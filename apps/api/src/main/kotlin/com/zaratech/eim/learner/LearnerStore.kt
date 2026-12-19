package com.zaratech.eim.learner

import com.zaratech.eim.preview.DevelopmentFixture
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty
import org.springframework.http.HttpStatus
import org.springframework.jdbc.core.JdbcTemplate
import org.springframework.jdbc.core.RowMapper
import org.springframework.security.oauth2.core.oidc.user.OidcUser
import org.springframework.stereotype.Service
import org.springframework.transaction.support.TransactionTemplate
import org.springframework.web.server.ResponseStatusException
import java.time.Clock
import java.time.OffsetDateTime
import java.time.ZoneOffset
import java.time.temporal.ChronoUnit
import java.util.UUID

data class Learner(val id: UUID, val targetRole: String, val version: Long)
data class StudyState(val itemId: UUID, val attempted: Boolean, val revealed: Boolean, val assisted: Boolean, val version: Long)
data class ReviewResult(val rating: String, val assisted: Boolean, val dueAt: String, val intervalMinutes: Long)
data class ModuleProgress(val moduleId: String, val reviewed: Int, val available: Int, val due: Int)
data class DueCard(val cardId: String, val moduleId: String, val dueAt: String)
data class ResumeCard(val cardId: String, val moduleId: String, val attempted: Boolean, val revealed: Boolean, val assisted: Boolean)
data class Progress(val reviewed: Int, val available: Int, val due: Int, val totalReviews: Long,
    val assistedReviews: Long, val unaidedReviews: Long, val modules: List<ModuleProgress>,
    val dueCards: List<DueCard>, val resume: ResumeCard?)

@Service
@ConditionalOnProperty(name = ["eim.learner.enabled"], havingValue = "true")
class LearnerStore(private val jdbc: JdbcTemplate, private val tx: TransactionTemplate,
    private val clock: Clock, private val fixture: DevelopmentFixture) {
    private val snapshot = DevelopmentFixture.FIXTURE_SHA256
    private val roleNames = setOf("Senior","Staff","Principal")
    private fun now() = OffsetDateTime.ofInstant(clock.instant(), ZoneOffset.UTC).truncatedTo(ChronoUnit.MICROS)
    private fun notFound(): Nothing = throw ResponseStatusException(HttpStatus.NOT_FOUND)
    private fun conflict(): Nothing = throw ResponseStatusException(HttpStatus.CONFLICT)
    private fun invalid(): Nothing = throw ResponseStatusException(HttpStatus.UNPROCESSABLE_ENTITY)
    private fun denied(): Nothing = throw ResponseStatusException(HttpStatus.FORBIDDEN)
    private fun <T : Any> transaction(f: () -> T): T = tx.execute { f() }!!
    private fun revision(cardId: String) = fixture.cards[cardId]?.get("revision")?.asInt() ?: notFound()
    private val learnerMapper = RowMapper { r, _ -> Learner(r.getObject("account_id",UUID::class.java), r.getString("target_role"), r.getLong("profile_version")) }
    private val stateMapper = RowMapper { r, _ -> StudyState(r.getObject("item_id",UUID::class.java),
        r.getObject("attempted_at") != null, r.getObject("revealed_at") != null, r.getBoolean("assisted"), r.getLong("version")) }

    init {
        require(fixture.available) { "Learner mode requires the verified isolated snapshot." }
        transaction {
            fixture.cards.forEach { (id, c) ->
                jdbc.update("""INSERT INTO preview_card_revision(snapshot_sha,card_id,revision,module_id)
                    VALUES (?,?,?,?) ON CONFLICT DO NOTHING""",snapshot,id,c.get("revision").asInt(),c.get("module_id").asText())
                val stored = jdbc.queryForObject("""SELECT module_id FROM preview_card_revision
                    WHERE snapshot_sha=? AND card_id=? AND revision=?""",String::class.java,snapshot,id,c.get("revision").asInt())
                require(stored == c.get("module_id").asText()) { "Snapshot membership mismatch." }
            }
            true
        }
    }

    /** Only a validated OIDC issuer+subject can identify an account. No email linking. */
    fun account(principal: OidcUser): Learner {
        val issuer = principal.idToken.issuer?.toString() ?: denied()
        val subject = principal.subject ?: denied()
        if (issuer.length > 1000 || subject.isBlank() || subject.length > 1000) denied()
        return transaction {
            jdbc.update("""INSERT INTO learner_account(account_id,issuer,subject,created_at)
                VALUES (?,?,?,?) ON CONFLICT (issuer,subject) DO NOTHING""",UUID.randomUUID(),issuer,subject,now())
            jdbc.query("SELECT * FROM learner_account WHERE issuer=? AND subject=? AND active",learnerMapper,issuer,subject)
                .singleOrNull() ?: denied()
        }
    }

    // A single account-row lock serializes this initial per-learner workflow.
    // It keeps attempt/review/profile transitions atomic across browser sessions.
    private fun lock(account: UUID): Learner =
        jdbc.query("SELECT * FROM learner_account WHERE account_id=? AND active FOR UPDATE",learnerMapper,account)
            .singleOrNull() ?: denied()

    fun role(account: UUID, role: String, version: Long): Learner = transaction {
        val current = lock(account)
        if (role !in roleNames) invalid()
        if (version != current.version) conflict()
        jdbc.update("UPDATE learner_account SET target_role=?,profile_version=profile_version+1 WHERE account_id=?",role,account)
        current.copy(targetRole = role, version = version+1)
    }

    private fun active(account: UUID, card: String, rev: Int): StudyState? =
        jdbc.query("""SELECT * FROM preview_study_item WHERE account_id=? AND snapshot_sha=? AND card_id=?
            AND revision=? AND reviewed_at IS NULL""",stateMapper,account,snapshot,card,rev).singleOrNull()

    fun state(account: UUID, card: String): StudyState? = active(account,card,revision(card))

    private fun open(account: Learner, card: String, rev: Int): StudyState {
        active(account.id,card,rev)?.let { return it }
        val id = UUID.randomUUID()
        jdbc.update("""INSERT INTO preview_study_item(account_id,item_id,snapshot_sha,card_id,revision,target_role,created_at)
            VALUES (?,?,?,?,?,?,?)""",account.id,id,snapshot,card,rev,account.targetRole,now())
        return active(account.id,card,rev)!!
    }

    fun attempt(account: UUID, card: String): StudyState = transaction {
        val actor = lock(account); val rev = revision(card)
        val state = open(actor,card,rev)
        if (!state.attempted) jdbc.update("""UPDATE preview_study_item SET attempted_at=?,version=version+1
            WHERE account_id=? AND item_id=?""",now(),account,state.itemId)
        active(account,card,rev)!!
    }

    fun consult(account: UUID, card: String, note: String): StudyState = transaction {
        val actor = lock(account); val rev = revision(card)
        if (fixture.relatedNotes(card).none { it.get("id").asText() == note }) notFound()
        val state = open(actor,card,rev)
        if (!state.assisted) jdbc.update("UPDATE preview_study_item SET assisted=true,version=version+1 WHERE account_id=? AND item_id=?",account,state.itemId)
        active(account,card,rev)!!
    }

    fun reveal(account: UUID, card: String, item: UUID): StudyState = transaction {
        lock(account); val rev = revision(card)
        val state = active(account,card,rev) ?: notFound()
        if (state.itemId != item) notFound()
        if (!state.attempted) conflict()
        if (!state.revealed) jdbc.update("UPDATE preview_study_item SET revealed_at=?,version=version+1 WHERE account_id=? AND item_id=?",now(),account,item)
        active(account,card,rev)!!
    }

    private data class StoredReview(val itemId: UUID, val cardId: String, val expectedVersion: Long, val result: ReviewResult)

    fun review(account: UUID, card: String, item: UUID, version: Long, key: UUID, rating: String): ReviewResult = transaction {
        lock(account); val rev = revision(card)
        if (rating !in FixedIntervalScheduler.ratings) invalid()
        // Idempotent exact retry; same key with a different item/rating is a conflict.
        val previous = jdbc.query("SELECT * FROM preview_review_attempt WHERE account_id=? AND request_key=?",RowMapper { r, _ ->
            StoredReview(r.getObject("item_id",UUID::class.java),r.getString("card_id"),r.getLong("expected_version"),ReviewResult(r.getString("rating"),r.getBoolean("assisted"),
                r.getObject("due_at",OffsetDateTime::class.java).toInstant().toString(),r.getLong("interval_minutes")))
        },account,key).singleOrNull()
        if (previous != null) {
            if (previous.itemId != item || previous.cardId != card || previous.result.rating != rating || previous.expectedVersion != version) conflict()
            return@transaction previous.result
        }
        val state = active(account,card,rev) ?: notFound()
        if (state.itemId != item) notFound()
        if (!state.revealed || !state.attempted || state.version != version) conflict()
        val prior = jdbc.query("""SELECT interval_minutes FROM preview_card_review_state
            WHERE account_id=? AND snapshot_sha=? AND card_id=? AND revision=?""",RowMapper { r, _ -> r.getLong(1) },
            account,snapshot,card,rev).singleOrNull()
        val mins = FixedIntervalScheduler.minutes(rating,prior,state.assisted)
        val reviewed = now(); val due = reviewed.plusMinutes(mins)
        jdbc.update("""INSERT INTO preview_review_attempt(account_id,item_id,request_key,snapshot_sha,card_id,revision,
            rating,assisted,target_role,reviewed_at,interval_minutes,due_at,scheduler_version,expected_version)
            SELECT account_id,item_id,?,snapshot_sha,card_id,revision,?,assisted,target_role,?,?,?,?,?
            FROM preview_study_item WHERE account_id=? AND item_id=?""",key,rating,reviewed,mins,due,FixedIntervalScheduler.VERSION,version,account,item)
        jdbc.update("""INSERT INTO preview_card_review_state(account_id,snapshot_sha,card_id,revision,last_reviewed_at,due_at,interval_minutes,last_rating)
            VALUES (?,?,?,?,?,?,?,?) ON CONFLICT(account_id,snapshot_sha,card_id,revision) DO UPDATE SET
            last_reviewed_at=EXCLUDED.last_reviewed_at,due_at=EXCLUDED.due_at,interval_minutes=EXCLUDED.interval_minutes,
            last_rating=EXCLUDED.last_rating,version=preview_card_review_state.version+1""",account,snapshot,card,rev,reviewed,due,mins,rating)
        jdbc.update("UPDATE preview_study_item SET reviewed_at=?,version=version+1 WHERE account_id=? AND item_id=?",reviewed,account,item)
        ReviewResult(rating,state.assisted,due.toInstant().toString(),mins)
    }

    fun progress(account: UUID): Progress = transaction {
        lock(account)
        val time = now()
        val modules = jdbc.query("""SELECT c.module_id, count(*) available,count(s.card_id) reviewed,
            count(*) FILTER (WHERE s.due_at<=?) due FROM preview_card_revision c
            LEFT JOIN preview_card_review_state s ON s.snapshot_sha=c.snapshot_sha AND s.card_id=c.card_id AND s.revision=c.revision AND s.account_id=?
            WHERE c.snapshot_sha=? GROUP BY c.module_id ORDER BY c.module_id""",RowMapper { r,_ ->
            ModuleProgress(r.getString("module_id"),r.getInt("reviewed"),r.getInt("available"),r.getInt("due")) },time,account,snapshot)
        val counts = jdbc.queryForMap("""SELECT count(*) total,count(*) FILTER(WHERE assisted) assisted
            FROM preview_review_attempt WHERE account_id=? AND snapshot_sha=?""",account,snapshot)
        val total = (counts["total"] as Number).toLong(); val assisted = (counts["assisted"] as Number).toLong()
        val due = jdbc.query("""SELECT s.card_id,c.module_id,s.due_at FROM preview_card_review_state s
            JOIN preview_card_revision c USING(snapshot_sha,card_id,revision)
            WHERE s.account_id=? AND s.snapshot_sha=? AND s.due_at<=? ORDER BY s.due_at,s.card_id LIMIT 5""",RowMapper { r,_ ->
            DueCard(r.getString("card_id"),r.getString("module_id"),r.getObject("due_at",OffsetDateTime::class.java).toInstant().toString()) },account,snapshot,time)
        val resume = jdbc.query("""SELECT i.card_id,c.module_id,i.attempted_at,i.revealed_at,i.assisted
            FROM preview_study_item i JOIN preview_card_revision c USING(snapshot_sha,card_id,revision)
            WHERE i.account_id=? AND i.snapshot_sha=? AND i.reviewed_at IS NULL
            ORDER BY i.created_at DESC,i.item_id LIMIT 1""",RowMapper { r,_ -> ResumeCard(r.getString("card_id"),r.getString("module_id"),
            r.getObject("attempted_at") != null,r.getObject("revealed_at") != null,r.getBoolean("assisted")) },account,snapshot).singleOrNull()
        Progress(modules.sumOf { it.reviewed },modules.sumOf { it.available },modules.sumOf { it.due },total,assisted,total-assisted,modules,due,resume)
    }
}
