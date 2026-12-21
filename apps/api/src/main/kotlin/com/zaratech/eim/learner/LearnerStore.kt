package com.zaratech.eim.learner

import com.zaratech.eim.content.ContentSnapshot
import com.zaratech.eim.account.AccountIdentity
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
    private val clock: Clock, private val workspace:StudyStore,private val staging:com.zaratech.eim.platform.StagingPolicy) {
    private val roleNames = setOf("Senior","Staff","Principal")
    private fun now() = OffsetDateTime.ofInstant(clock.instant(), ZoneOffset.UTC).truncatedTo(ChronoUnit.MICROS)
    private fun notFound(): Nothing = throw ResponseStatusException(HttpStatus.NOT_FOUND)
    private fun conflict(): Nothing = throw ResponseStatusException(HttpStatus.CONFLICT)
    private fun invalid(): Nothing = throw ResponseStatusException(HttpStatus.UNPROCESSABLE_ENTITY)
    private fun denied(): Nothing = throw ResponseStatusException(HttpStatus.FORBIDDEN)
    private fun <T : Any> transaction(f: () -> T): T = tx.execute { f() }!!
    private fun revision(content: ContentSnapshot, cardId: String) = content.cards[cardId]?.get("revision")?.asInt() ?: notFound()
    private val learnerMapper = RowMapper { r, _ -> Learner(r.getObject("account_id",UUID::class.java), r.getString("target_role"), r.getLong("profile_version")) }
    private val stateMapper = RowMapper { r, _ -> StudyState(r.getObject("item_id",UUID::class.java),
        r.getObject("attempted_at") != null, r.getObject("revealed_at") != null, r.getBoolean("assisted"), r.getLong("version")) }

    /** Only a validated OIDC issuer+subject can identify an account. No email linking. */
    fun account(principal: OidcUser): Learner {
        if(!staging.permits(principal))denied()
        val identity=AccountIdentity.from(principal)
        val issuer=identity.issuer; val subject=identity.subject
        return transaction {
            identity.lock(jdbc)
            if(identity.closed(jdbc))denied()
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

    private fun active(account: UUID, snapshot: String, card: String, rev: Int, queue:UUID?): StudyState? =
        jdbc.query("""SELECT * FROM preview_study_item WHERE account_id=? AND snapshot_sha=? AND card_id=?
            AND revision=? AND queue_id IS NOT DISTINCT FROM CAST(? AS uuid) AND reviewed_at IS NULL AND invalidated_at IS NULL""",stateMapper,account,snapshot,card,rev,queue).singleOrNull()

    fun state(account: UUID, card: String, content: ContentSnapshot, queue:UUID?=null): StudyState? = tx.execute {
        lock(account)
        val rev=revision(content,card)
        queue?.let { workspace.requireCurrent(account,it,content,card,rev) }
        active(account,content.snapshotSha,card,rev,queue)
    }

    private fun open(account: Learner, snapshot: String, card: String, rev: Int, releaseId: String, queue:UUID?): StudyState {
        active(account.id,snapshot,card,rev,queue)?.let { return it }
        val id = UUID.randomUUID()
        jdbc.update("""INSERT INTO preview_study_item(account_id,item_id,snapshot_sha,card_id,revision,target_role,created_at,release_id,queue_id)
            VALUES (?,?,?,?,?,?,?,?,?)""",account.id,id,snapshot,card,rev,account.targetRole,now(),releaseId,queue)
        return active(account.id,snapshot,card,rev,queue)!!
    }

    fun attempt(account: UUID, card: String, content: ContentSnapshot, queue:UUID?=null): StudyState = transaction {
        val snapshot=content.snapshotSha
        val actor = lock(account); val rev = revision(content,card)
        val target=queue?.let { workspace.requireCurrent(account,it,content,card,rev) } ?: actor.targetRole
        val state = open(actor.copy(targetRole=target),snapshot,card,rev,content.releaseId,queue)
        if (!state.attempted) jdbc.update("""UPDATE preview_study_item SET attempted_at=?,version=version+1
            WHERE account_id=? AND item_id=?""",now(),account,state.itemId)
        active(account,snapshot,card,rev,queue)!!
    }

    fun consult(account: UUID, card: String, note: String, content: ContentSnapshot, queue:UUID?=null): StudyState = transaction {
        val snapshot=content.snapshotSha
        val actor = lock(account); val rev = revision(content,card)
        if (content.relatedNotes(card).none { it.get("id").asText() == note }) notFound()
        val target=queue?.let { workspace.requireCurrent(account,it,content,card,rev) } ?: actor.targetRole
        val state = open(actor.copy(targetRole=target),snapshot,card,rev,content.releaseId,queue)
        if (!state.assisted) jdbc.update("UPDATE preview_study_item SET assisted=true,version=version+1 WHERE account_id=? AND item_id=?",account,state.itemId)
        active(account,snapshot,card,rev,queue)!!
    }

    fun reveal(account: UUID, card: String, item: UUID, content: ContentSnapshot, queue:UUID?=null): StudyState = transaction {
        val snapshot=content.snapshotSha
        lock(account); val rev = revision(content,card)
        queue?.let { workspace.requireCurrent(account,it,content,card,rev) }
        val state = active(account,snapshot,card,rev,queue) ?: notFound()
        if (state.itemId != item) notFound()
        if (!state.attempted) conflict()
        if (!state.revealed) jdbc.update("UPDATE preview_study_item SET revealed_at=?,version=version+1 WHERE account_id=? AND item_id=?",now(),account,item)
        active(account,snapshot,card,rev,queue)!!
    }

    private data class StoredReview(val itemId: UUID, val cardId: String, val snapshot: String, val revision: Int, val expectedVersion: Long, val queueId:UUID?, val result: ReviewResult)

    fun review(account: UUID, card: String, item: UUID, version: Long, key: UUID, rating: String, content: ContentSnapshot, queue:UUID?=null): ReviewResult = transaction {
        val snapshot=content.snapshotSha
        lock(account); val rev = revision(content,card)
        if (rating !in FixedIntervalScheduler.ratings) invalid()
        // Idempotent exact retry; same key with a different item/rating is a conflict.
        val previous = jdbc.query("SELECT a.*,i.queue_id FROM preview_review_attempt a JOIN preview_study_item i USING(account_id,item_id) WHERE a.account_id=? AND a.request_key=?",RowMapper { r, _ ->
            StoredReview(r.getObject("item_id",UUID::class.java),r.getString("card_id"),r.getString("snapshot_sha"),r.getInt("revision"),r.getLong("expected_version"),r.getObject("queue_id",UUID::class.java),ReviewResult(r.getString("rating"),r.getBoolean("assisted"),
                r.getObject("due_at",OffsetDateTime::class.java).toInstant().toString(),r.getLong("interval_minutes")))
        },account,key).singleOrNull()
        if (previous != null) {
            if (previous.itemId != item || previous.cardId != card || previous.snapshot != snapshot || previous.revision != rev || previous.result.rating != rating || previous.expectedVersion != version || previous.queueId != queue) conflict()
            return@transaction previous.result
        }
        queue?.let { workspace.requireCurrent(account,it,content,card,rev) }
        val state = active(account,snapshot,card,rev,queue) ?: notFound()
        if (state.itemId != item) notFound()
        if (!state.revealed || !state.attempted || state.version != version) conflict()
        val prior = jdbc.query("""SELECT interval_minutes FROM preview_card_review_state
            WHERE account_id=? AND card_id=? AND revision=? ORDER BY last_reviewed_at DESC,snapshot_sha LIMIT 1""",RowMapper { r, _ -> r.getLong(1) },
            account,card,rev).singleOrNull()
        val mins = FixedIntervalScheduler.minutes(rating,prior,state.assisted)
        val reviewed = now(); val due = reviewed.plusMinutes(mins)
        jdbc.update("""INSERT INTO preview_review_attempt(account_id,item_id,request_key,snapshot_sha,card_id,revision,
            rating,assisted,target_role,reviewed_at,interval_minutes,due_at,scheduler_version,expected_version,release_id)
            SELECT account_id,item_id,?,snapshot_sha,card_id,revision,?,assisted,target_role,?,?,?,?,?,release_id
            FROM preview_study_item WHERE account_id=? AND item_id=?""",key,rating,reviewed,mins,due,FixedIntervalScheduler.VERSION,version,account,item)
        jdbc.update("""INSERT INTO preview_card_review_state(account_id,snapshot_sha,card_id,revision,last_reviewed_at,due_at,interval_minutes,last_rating)
            VALUES (?,?,?,?,?,?,?,?) ON CONFLICT(account_id,snapshot_sha,card_id,revision) DO UPDATE SET
            last_reviewed_at=EXCLUDED.last_reviewed_at,due_at=EXCLUDED.due_at,interval_minutes=EXCLUDED.interval_minutes,
            last_rating=EXCLUDED.last_rating,version=preview_card_review_state.version+1""",account,snapshot,card,rev,reviewed,due,mins,rating)
        jdbc.update("UPDATE preview_study_item SET reviewed_at=?,version=version+1 WHERE account_id=? AND item_id=?",reviewed,account,item)
        queue?.let { workspace.advance(account,it) }
        ReviewResult(rating,state.assisted,due.toInstant().toString(),mins)
    }

    fun progress(account: UUID, content: ContentSnapshot): Progress = transaction {
        val snapshot=content.snapshotSha
        lock(account)
        val time = now()
        val modules = jdbc.query("""SELECT c.module_id, count(*) available,count(s.card_id) reviewed,
            count(*) FILTER (WHERE s.due_at<=?) due FROM preview_card_revision c
            LEFT JOIN LATERAL (SELECT s.card_id,s.due_at FROM preview_card_review_state s
                WHERE s.card_id=c.card_id AND s.revision=c.revision AND s.account_id=? ORDER BY s.last_reviewed_at DESC,s.snapshot_sha LIMIT 1) s ON true
            WHERE c.snapshot_sha=? GROUP BY c.module_id ORDER BY c.module_id""",RowMapper { r,_ ->
            ModuleProgress(r.getString("module_id"),r.getInt("reviewed"),r.getInt("available"),r.getInt("due")) },time,account,snapshot)
        val counts = jdbc.queryForMap("""SELECT count(*) total,count(*) FILTER(WHERE assisted) assisted
            FROM preview_review_attempt WHERE account_id=?""",account)
        val total = (counts["total"] as Number).toLong(); val assisted = (counts["assisted"] as Number).toLong()
        val due = jdbc.query("""SELECT c.card_id,c.module_id,s.due_at FROM preview_card_revision c
            JOIN LATERAL (SELECT s.due_at FROM preview_card_review_state s WHERE s.account_id=? AND s.card_id=c.card_id AND s.revision=c.revision
                ORDER BY s.last_reviewed_at DESC,s.snapshot_sha LIMIT 1) s ON true
            WHERE c.snapshot_sha=? AND s.due_at<=? ORDER BY s.due_at,c.card_id LIMIT 5""",RowMapper { r,_ ->
            DueCard(r.getString("card_id"),r.getString("module_id"),r.getObject("due_at",OffsetDateTime::class.java).toInstant().toString()) },account,snapshot,time)
        val resume = jdbc.query("""SELECT i.card_id,c.module_id,i.attempted_at,i.revealed_at,i.assisted
            FROM preview_study_item i JOIN preview_card_revision c USING(snapshot_sha,card_id,revision)
            WHERE i.account_id=? AND i.snapshot_sha=? AND i.reviewed_at IS NULL AND i.invalidated_at IS NULL AND i.queue_id IS NULL
            ORDER BY i.created_at DESC,i.item_id LIMIT 1""",RowMapper { r,_ -> ResumeCard(r.getString("card_id"),r.getString("module_id"),
            r.getObject("attempted_at") != null,r.getObject("revealed_at") != null,r.getBoolean("assisted")) },account,snapshot).singleOrNull()
        Progress(modules.sumOf { it.reviewed },modules.sumOf { it.available },modules.sumOf { it.due },total,assisted,total-assisted,modules,due,resume)
    }
}
