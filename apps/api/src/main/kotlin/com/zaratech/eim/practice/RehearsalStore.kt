package com.zaratech.eim.practice

import com.zaratech.eim.content.*
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty
import org.springframework.http.HttpStatus
import org.springframework.jdbc.core.JdbcTemplate
import org.springframework.jdbc.core.RowMapper
import org.springframework.stereotype.Service
import org.springframework.web.server.ResponseStatusException
import java.time.Clock
import java.time.OffsetDateTime
import java.util.UUID

data class RehearsalSummary(val id:UUID,val releaseId:String,val mode:String,val labPath:String?,
    val targetRole:String,val status:String,val cursor:Int,val size:Int,val version:Long,val createdAt:String)
data class RehearsalItemResult(val ordinal:Int,val cardId:String?,val revision:Int?,val kind:String,
    val phase:String,val plannedMinutes:Int,val elapsedMillis:Long,val observations:Map<String,String>)
data class RehearsalLibrary(val available:Boolean,val releaseId:String?,val sessions:List<RehearsalSummary>)
data class RehearsalMaterial(val id:String,val path:String,val sha256:String,val text:String)
data class RehearsalStep(val ordinal:Int,val kind:String,val cardId:String?,val revision:Int?,
    val plannedMinutes:Int,val elapsedMillis:Long,val running:Boolean,val phase:String,val prompt:String,
    val followUps:List<String>,val reference:Map<String,Any>?,val materials:List<RehearsalMaterial>)
data class RehearsalDetail(val session:RehearsalSummary,val current:RehearsalStep?,
    val items:List<RehearsalItemResult>,val debrief:List<RehearsalMaterial>)

@Service
@ConditionalOnProperty(name=["eim.learner.enabled"],havingValue="true")
class RehearsalStore(private val jdbc:JdbcTemplate,private val clock:Clock) {
    // Every entry point is called within ReleaseStore's shared publication
    // transaction, with account row locked before reading or writing any session.
    private fun missing():Nothing = throw ResponseStatusException(HttpStatus.NOT_FOUND)
    private fun conflict():Nothing = throw ResponseStatusException(HttpStatus.CONFLICT)
    private fun invalid():Nothing = throw ResponseStatusException(HttpStatus.UNPROCESSABLE_ENTITY)
    private fun now()=OffsetDateTime.now(clock)
    private fun lock(account:UUID):String=jdbc.query("""SELECT target_role FROM learner_account
        WHERE account_id=? AND active FOR UPDATE""",RowMapper { r,_->r.getString(1) },account).singleOrNull()
        ?: throw ResponseStatusException(HttpStatus.FORBIDDEN)
    private data class Stored(val summary:RehearsalSummary,val running:OffsetDateTime?,val snapshot:String)
    private val mapper=RowMapper { r,_->Stored(RehearsalSummary(r.getObject("rehearsal_id",UUID::class.java),
        r.getString("release_id"),r.getString("mode"),r.getString("lab_path"),r.getString("target_role"),
        r.getString("status"),r.getInt("cursor"),r.getInt("size"),r.getLong("version"),
        r.getObject("created_at",OffsetDateTime::class.java).toInstant().toString()),
        r.getObject("running_since",OffsetDateTime::class.java),r.getString("snapshot_sha")) }
    private fun read(account:UUID,id:UUID)=jdbc.query("SELECT * FROM learner_rehearsal WHERE account_id=? AND rehearsal_id=?",mapper,account,id).singleOrNull()
    private fun items(account:UUID,id:UUID)=jdbc.query("""SELECT * FROM learner_rehearsal_item WHERE account_id=? AND rehearsal_id=? ORDER BY ordinal""",
        RowMapper { r,_->
            val values=parse(r.getString("observations"))
            RehearsalItemResult(r.getInt("ordinal"),r.getString("card_id"),r.getObject("revision",Integer::class.java)?.toInt(),
                r.getString("kind"),r.getString("phase"),r.getInt("planned_minutes"),r.getLong("elapsed_ms"),
                values.propertyNames().associateWith { values.string(it) })
        },account,id)
    private fun material(s:ContentSnapshot,id:String)=s.companions.getValue(id).let { RehearsalMaterial(it.id,it.path,it.sha256,it.raw) }

    fun library(account:UUID,s:ContentSnapshot?):RehearsalLibrary {
        lock(account)
        val sessions=jdbc.query("""SELECT * FROM learner_rehearsal WHERE account_id=?
            ORDER BY (status='ACTIVE') DESC,created_at DESC,rehearsal_id DESC LIMIT 20""",mapper,account).map { it.summary }
        return RehearsalLibrary(available(s),s?.releaseId,sessions)
    }
    private fun detail(account:UUID,stored:Stored,s:ContentSnapshot?):RehearsalDetail {
        val session=stored.summary
        val results=items(account,session.id)
        val eligible=available(s) && s!!.releaseId==session.releaseId && s.snapshotSha==stored.snapshot
        val current=if(session.status=="ACTIVE" && eligible) {
            val snapshot=s!!
            val item=results[session.cursor]
            val card=item.cardId?.let { snapshot.cards.getValue(it) }
            check(card==null || card.number("revision")==item.revision)
            val prompt=card?.string("prompt") ?: starPrompt(snapshot.companions.getValue("star").raw,session.targetRole)
            val followups=card?.let { probes(it,session.targetRole,session.labPath) }.orEmpty()
            val reference=if(item.phase=="DEBRIEF" && card!=null) mapOf(
                "recallAnswer" to card.get("recall_answer"),
                "answerFramework" to card.get("answer_framework"),
                "expectedIndicators" to criteria(card,session.targetRole,session.labPath),
                "redFlags" to card.get("red_flags"),"verification" to card.get("verification")
            ) else null
            val materials=when {
                session.mode=="lab" && item.phase=="PROMPT" ->
                    listOf(material(snapshot,"candidate"),material(snapshot,"starter"))
                session.mode=="lab" && item.phase=="DEBRIEF" ->
                    listOf(material(snapshot,"reference-guide"),material(snapshot,"reference-code"))
                item.kind=="star" && item.phase=="DEBRIEF" -> listOf(material(snapshot,"star"))
                else -> emptyList()
            }
            RehearsalStep(item.ordinal,item.kind,item.cardId,item.revision,item.plannedMinutes,
                elapsedMillis(item.elapsedMillis,stored.running,now()),stored.running!=null,item.phase,prompt,followups,reference,materials)
        } else null
        // The full interviewer guide contains other answers. Never expose it
        // during the initial mock, nor through a completed session on a withdrawn release.
        val debrief=if(session.status=="COMPLETE" && eligible && results.all { it.phase=="REVIEWED" }) {
            if(session.mode=="mock") listOf(material(s!!,"interviewer"))
            else listOf(material(s!!,"reference-guide"),material(s,"reference-code"))
        } else emptyList()
        return RehearsalDetail(session,current,results,debrief)
    }
    fun get(account:UUID,id:UUID,s:ContentSnapshot?):RehearsalDetail {
        lock(account)
        return detail(account,read(account,id)?:missing(),s)
    }
    fun start(account:UUID,key:UUID,mode:String,path:String?,release:String,s:ContentSnapshot?):RehearsalDetail {
        val role=lock(account)
        if(mode !in setOf("mock","lab") || (mode=="mock" && path!=null) ||
            (mode=="lab" && path !in setOf("lost-update","unsafe-publication"))) invalid()
        if(!available(s) || s!!.releaseId!=release) conflict()
        val snapshot=s!!
        read(account,key)?.let {
            if(it.summary.mode!=mode || it.summary.labPath!=path || it.summary.releaseId!=release) conflict()
            return detail(account,it,snapshot)
        }
        if(jdbc.queryForObject("SELECT EXISTS(SELECT 1 FROM learner_rehearsal WHERE account_id=? AND status='ACTIVE')",Boolean::class.java,account)==true) conflict()
        val steps=plan(mode)
        jdbc.update("""INSERT INTO learner_rehearsal(account_id,rehearsal_id,release_id,snapshot_sha,mode,lab_path,
            target_role,status,size,running_since) VALUES (?,?,?,?,?,?,?,'ACTIVE',?,?)""",
            account,key,release,snapshot.snapshotSha,mode,path,role,steps.size,now())
        steps.forEachIndexed { n,step ->
            val card=step.cardId?.let { snapshot.cards.getValue(it) }
            jdbc.update("""INSERT INTO learner_rehearsal_item(account_id,rehearsal_id,release_id,snapshot_sha,
                ordinal,kind,card_id,revision,module_id,star_companion_id,planned_minutes,phase)
                VALUES (?,?,?,?,?,?,?,?,?,?,?,'PROMPT')""",account,key,release,snapshot.snapshotSha,n,
                if(card==null) "star" else "card",step.cardId,card?.number("revision"),"1.01",if(card==null) "star" else null,step.minutes)
        }
        return detail(account,read(account,key)!!,snapshot)
    }
    fun command(account:UUID,id:UUID,release:String,expected:Long,action:String,observations:Map<String,String>?,s:ContentSnapshot?):RehearsalDetail {
        lock(account)
        val stored=read(account,id)?:missing()
        val session=stored.summary
        if(session.status!="ACTIVE" || session.version!=expected || !available(s) || s!!.releaseId!=release ||
            session.releaseId!=release || stored.snapshot!=s.snapshotSha) conflict()
        val snapshot=s!!
        val item=items(account,id)[session.cursor]
        val at=now()
        val elapsed=elapsedMillis(item.elapsedMillis,stored.running,at)
        if(action!="finish" && observations!=null) invalid()
        when(action) {
            "pause" -> {
                if(item.phase!="PROMPT" || stored.running==null) conflict()
                updateItem(account,id,item.ordinal,"PROMPT",elapsed,emptyMap())
                updateSession(account,id,session.cursor,"ACTIVE",null,null)
            }
            "resume" -> {
                if(item.phase!="PROMPT" || stored.running!=null) conflict()
                updateSession(account,id,session.cursor,"ACTIVE",at,null)
            }
            "attempt" -> {
                if(item.phase!="PROMPT") conflict()
                updateItem(account,id,item.ordinal,"DEBRIEF",elapsed,emptyMap())
                updateSession(account,id,session.cursor,"ACTIVE",null,null)
            }
            "skip" -> {
                if(item.phase!="PROMPT") conflict()
                // No reveal and no fabricated observation on skipped items.
                updateItem(account,id,item.ordinal,"SKIPPED",elapsed,emptyMap())
                advance(account,session,at)
            }
            "finish" -> {
                if(item.phase!="DEBRIEF") conflict()
                val expectedIds=item.cardId?.let { applicable(it,session.targetRole,session.labPath) }.orEmpty()
                val values=observations?:emptyMap()
                if(values.keys!=expectedIds || values.values.any { it !in setOf("not-observed","needs-practice","self-observed") }) invalid()
                updateItem(account,id,item.ordinal,"REVIEWED",elapsed,values)
                advance(account,session,at)
            }
            "abandon" -> {
                updateItem(account,id,item.ordinal,item.phase,elapsed,item.observations)
                updateSession(account,id,session.cursor,"ABANDONED",null,at)
            }
            else -> invalid()
        }
        return detail(account,read(account,id)!!,snapshot)
    }
    private fun advance(account:UUID,session:RehearsalSummary,at:OffsetDateTime) {
        val cursor=session.cursor+1
        if(cursor==session.size) updateSession(account,session.id,cursor,"COMPLETE",null,at)
        else updateSession(account,session.id,cursor,"ACTIVE",at,null)
    }
    private fun updateItem(account:UUID,id:UUID,ordinal:Int,phase:String,elapsed:Long,observations:Map<String,String>) {
        check(jdbc.update("""UPDATE learner_rehearsal_item SET phase=?,elapsed_ms=?,observations=CAST(? AS jsonb)
            WHERE account_id=? AND rehearsal_id=? AND ordinal=?""",phase,elapsed,strictJson.writeValueAsString(observations),account,id,ordinal)==1)
    }
    private fun updateSession(account:UUID,id:UUID,cursor:Int,status:String,running:OffsetDateTime?,ended:OffsetDateTime?) {
        check(jdbc.update("""UPDATE learner_rehearsal SET cursor=?,status=?,running_since=?,ended_at=?,version=version+1
            WHERE account_id=? AND rehearsal_id=?""",cursor,status,running,ended,account,id)==1)
    }
}
