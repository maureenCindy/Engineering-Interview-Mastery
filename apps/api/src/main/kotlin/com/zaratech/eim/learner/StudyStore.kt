package com.zaratech.eim.learner

import com.zaratech.eim.content.ContentSnapshot
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty
import org.springframework.http.HttpStatus
import org.springframework.jdbc.core.JdbcTemplate
import org.springframework.jdbc.core.RowMapper
import org.springframework.stereotype.Service
import org.springframework.transaction.support.TransactionTemplate
import org.springframework.web.server.ResponseStatusException
import java.time.Clock
import java.time.OffsetDateTime
import java.util.UUID

data class StudyPlan(val pace: Int = 10, val scope: String = "all", val moduleIds: List<String> = emptyList(), val version: Long = 0)
data class Bookmark(val kind: String, val id: String, val moduleId: String, val savedRevision: Int,
    val currentRevision: Int?, val label: String?)
data class QueueCard(val cardId: String, val moduleId: String, val revision: Int, val reason: String)
data class StudyQueue(val id: UUID, val releaseId: String, val targetRole: String, val mode: String, val planVersion: Long,
    val status: String, val cursor: Int, val size: Int, val version: Long, val current: QueueCard?)
data class QueueOverview(val due: Int, val relearn: Int, val newCards: Int, val queue: StudyQueue?)

internal data class Candidate(val cardId: String, val moduleId: String, val revision: Int, val dueAt: OffsetDateTime?, val prior: Boolean)
internal fun eligibleCards(candidates: List<Candidate>, plan: StudyPlan, now: OffsetDateTime): List<QueueCard> =
    candidates.filter { plan.scope=="all" || it.moduleId in plan.moduleIds }
        .filter { it.dueAt==null || !it.dueAt.isAfter(now) }
        .sortedWith(compareBy<Candidate> { if(it.dueAt!=null) 0 else if(it.prior) 1 else 2 }
            .thenBy { it.dueAt }.thenBy { it.cardId })
        .map { QueueCard(it.cardId,it.moduleId,it.revision,if(it.dueAt!=null) "due" else if(it.prior) "relearn" else "new") }

@Service
@ConditionalOnProperty(name = ["eim.learner.enabled"], havingValue = "true")
class StudyStore(private val jdbc: JdbcTemplate, private val tx: TransactionTemplate, private val clock: Clock) {
    private fun missing(): Nothing = throw ResponseStatusException(HttpStatus.NOT_FOUND)
    private fun conflict(): Nothing = throw ResponseStatusException(HttpStatus.CONFLICT)
    private fun invalid(): Nothing = throw ResponseStatusException(HttpStatus.UNPROCESSABLE_ENTITY)
    private fun <T:Any> transaction(f:()->T):T = tx.execute { f() }!!
    private fun lock(account:UUID):String = jdbc.query("SELECT target_role FROM learner_account WHERE account_id=? AND active FOR UPDATE",
        RowMapper { r,_->r.getString(1) },account).singleOrNull() ?: throw ResponseStatusException(HttpStatus.FORBIDDEN)
    private fun readPlan(account:UUID):StudyPlan = jdbc.query("SELECT * FROM learner_study_plan WHERE account_id=?",
        RowMapper { r,_->StudyPlan(r.getInt("pace"),r.getString("scope"),emptyList(),r.getLong("version")) },account)
        .singleOrNull()?.copy(moduleIds=jdbc.query("SELECT module_id FROM learner_plan_module WHERE account_id=? ORDER BY module_id",
            RowMapper { r,_->r.getString(1) },account)) ?: StudyPlan()
    fun plan(account:UUID):StudyPlan = transaction { lock(account); readPlan(account) }
    fun savePlan(account:UUID, proposed:StudyPlan, content:ContentSnapshot):StudyPlan = transaction {
        lock(account)
        val old=readPlan(account)
        if(old.version!=proposed.version) conflict()
        val modules=proposed.moduleIds.toSet()
        val available=content.cards.values.map { it.get("module_id").asText() }.toSet()
        // An existing selection may stay saved if it disappears from a new release.
        if(proposed.pace !in 1..30 || proposed.scope !in setOf("all","selected") ||
            modules.size!=proposed.moduleIds.size || modules.size>100 ||
            (proposed.scope=="all" && modules.isNotEmpty()) || (proposed.scope=="selected" && modules.isEmpty()) ||
            !modules.all { it in available || it in old.moduleIds }) invalid()
        jdbc.update("""INSERT INTO learner_study_plan(account_id,pace,scope,version) VALUES (?,?,?,1)
            ON CONFLICT(account_id) DO UPDATE SET pace=EXCLUDED.pace,scope=EXCLUDED.scope,version=learner_study_plan.version+1""",
            account,proposed.pace,proposed.scope)
        jdbc.update("DELETE FROM learner_plan_module WHERE account_id=?",account)
        modules.sorted().forEach { jdbc.update("INSERT INTO learner_plan_module(account_id,module_id) VALUES (?,?)",account,it) }
        readPlan(account)
    }

    private fun artifact(s:ContentSnapshot?,kind:String,id:String) = when(kind) {
        "card" -> s?.cards?.get(id)
        "note" -> s?.notes?.get(id)
        else -> invalid()
    }
    fun bookmarks(account:UUID,content:ContentSnapshot?):List<Bookmark> = transaction {
        lock(account)
        jdbc.query("SELECT * FROM learner_bookmark WHERE account_id=? ORDER BY created_at DESC,kind,artifact_id",
            RowMapper { r,_->
                val kind=r.getString("kind"); val id=r.getString("artifact_id"); val node=artifact(content,kind,id)
                Bookmark(kind,id,node?.get("module_id")?.asText() ?: r.getString("module_id"),r.getInt("revision"),
                    node?.get("revision")?.asInt(),node?.get(if(kind=="card") "prompt" else "title")?.asText())
            },account)
    }
    fun bookmark(account:UUID,kind:String,id:String,s:ContentSnapshot):List<Bookmark> = transaction {
        lock(account)
        val node=artifact(s,kind,id) ?: missing()
        if(jdbc.queryForObject("SELECT count(*) FROM learner_bookmark WHERE account_id=?",Long::class.java,account)!! >= 500 &&
            jdbc.queryForObject("SELECT count(*) FROM learner_bookmark WHERE account_id=? AND kind=? AND artifact_id=?",Long::class.java,account,kind,id)==0L) invalid()
        jdbc.update("""INSERT INTO learner_bookmark(account_id,kind,artifact_id,revision,module_id,release_id)
            VALUES (?,?,?,?,?,?) ON CONFLICT(account_id,kind,artifact_id) DO NOTHING""",account,kind,id,node.get("revision").asInt(),
            node.get("module_id").asText(),s.releaseId)
        bookmarks(account,s)
    }
    fun removeBookmark(account:UUID,kind:String,id:String):Boolean = transaction {
        lock(account)
        if(kind !in setOf("card","note")) invalid()
        jdbc.update("DELETE FROM learner_bookmark WHERE account_id=? AND kind=? AND artifact_id=?",account,kind,id)
        true
    }

    private fun candidates(account:UUID,s:ContentSnapshot,plan:StudyPlan):List<QueueCard> = eligibleCards(
        jdbc.query("""SELECT c.card_id,c.module_id,c.revision,s.due_at,
            EXISTS(SELECT 1 FROM preview_review_attempt a WHERE a.account_id=? AND a.card_id=c.card_id) prior
            FROM preview_card_revision c
            LEFT JOIN LATERAL (SELECT due_at FROM preview_card_review_state r WHERE r.account_id=? AND r.card_id=c.card_id
              AND r.revision=c.revision ORDER BY last_reviewed_at DESC,snapshot_sha LIMIT 1) s ON true
            WHERE c.snapshot_sha=?""",RowMapper { r,_ -> Candidate(r.getString("card_id"),r.getString("module_id"),r.getInt("revision"),
            r.getObject("due_at",OffsetDateTime::class.java),r.getBoolean("prior")) },account,account,s.snapshotSha),plan,OffsetDateTime.now(clock))

    private val queueMapper = RowMapper { r,_ -> StudyQueue(r.getObject("queue_id",UUID::class.java),r.getString("release_id"),
        r.getString("target_role"),r.getString("mode"),r.getLong("plan_version"),r.getString("status"),r.getInt("cursor"),
        r.getInt("size"),r.getLong("version"),if(r.getString("card_id")==null) null else
        QueueCard(r.getString("card_id"),r.getString("module_id"),r.getInt("revision"),r.getString("reason"))) }
    private val selectQueue = """SELECT q.*,c.card_id,c.module_id,c.revision,c.reason FROM learner_study_queue q
        LEFT JOIN learner_queue_card c ON c.account_id=q.account_id AND c.queue_id=q.queue_id AND c.ordinal=q.cursor AND q.status='ACTIVE'
        WHERE q.account_id=?"""
    private fun get(account:UUID,id:UUID):StudyQueue? = jdbc.query("$selectQueue AND q.queue_id=?",queueMapper,account,id).singleOrNull()
    private fun current(account:UUID):StudyQueue? = jdbc.query("$selectQueue ORDER BY (q.status='ACTIVE') DESC,q.created_at DESC,q.queue_id DESC LIMIT 1",queueMapper,account).singleOrNull()
    fun overview(account:UUID,s:ContentSnapshot?):QueueOverview = transaction {
        lock(account)
        val cards=if(s==null) emptyList() else candidates(account,s,readPlan(account))
        QueueOverview(cards.count { it.reason=="due" },cards.count { it.reason=="relearn" },cards.count { it.reason=="new" },current(account))
    }
    fun start(account:UUID,s:ContentSnapshot,mode:String,planVersion:Long,key:UUID):StudyQueue = transaction {
        val role=lock(account)
        if(mode !in setOf("due","mixed")) invalid()
        val previous=jdbc.query("$selectQueue AND q.request_key=?",queueMapper,account,key).singleOrNull()
        if(previous!=null) {
            if(previous.mode!=mode || previous.planVersion!=planVersion || previous.releaseId!=s.releaseId) conflict()
            return@transaction previous
        }
        val plan=readPlan(account)
        if(plan.version!=planVersion || current(account)?.status=="ACTIVE") conflict()
        val cards=candidates(account,s,plan).filter { mode=="mixed" || it.reason!="new" }.take(plan.pace)
        if(cards.isEmpty()) invalid()
        val id=UUID.randomUUID()
        jdbc.update("""INSERT INTO learner_study_queue(account_id,queue_id,request_key,release_id,snapshot_sha,target_role,plan_version,mode,status,size)
            VALUES (?,?,?,?,?,?,?,?,'ACTIVE',?)""",account,id,key,s.releaseId,s.snapshotSha,role,planVersion,mode,cards.size)
        cards.forEachIndexed { i,c -> jdbc.update("""INSERT INTO learner_queue_card(account_id,queue_id,ordinal,release_id,snapshot_sha,card_id,revision,module_id,reason)
            VALUES (?,?,?,?,?,?,?,?,?)""",account,id,i,s.releaseId,s.snapshotSha,c.cardId,c.revision,c.moduleId,c.reason) }
        get(account,id)!!
    }
    fun abandon(account:UUID,id:UUID,version:Long):StudyQueue = transaction {
        lock(account)
        val q=get(account,id) ?: missing()
        if(q.status=="ABANDONED" && q.version==version+1) return@transaction q
        if(q.status!="ACTIVE" || q.version!=version) conflict()
        jdbc.update("""UPDATE learner_study_queue SET status='ABANDONED',ended_at=now(),version=version+1
            WHERE account_id=? AND queue_id=?""",account,id)
        jdbc.update("""UPDATE preview_study_item SET invalidated_at=now(),version=version+1
            WHERE account_id=? AND queue_id=? AND reviewed_at IS NULL AND invalidated_at IS NULL""",account,id)
        get(account,id)!!
    }
    // Called only within the learner's transaction after the account and publication locks.
    internal fun requireCurrent(account:UUID,id:UUID,content:ContentSnapshot,card:String,revision:Int):String {
        val q=get(account,id) ?: missing()
        if(q.status!="ACTIVE" || q.releaseId!=content.releaseId || q.current?.cardId!=card || q.current.revision!=revision) conflict()
        return q.targetRole
    }
    internal fun advance(account:UUID,id:UUID) {
        check(jdbc.update("""UPDATE learner_study_queue SET cursor=cursor+1,version=version+1,
            status=CASE WHEN cursor+1=size THEN 'COMPLETE' ELSE status END,
            ended_at=CASE WHEN cursor+1=size THEN now() ELSE ended_at END
            WHERE account_id=? AND queue_id=? AND status='ACTIVE'""",account,id)==1)
    }
}
