package com.zaratech.eim.learner

import com.zaratech.eim.content.*
import com.zaratech.eim.practice.available
import com.zaratech.eim.practice.criteria
import com.zaratech.eim.practice.plan
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty
import org.springframework.http.HttpStatus
import org.springframework.http.CacheControl
import org.springframework.http.ResponseEntity
import org.springframework.jdbc.core.JdbcTemplate
import org.springframework.jdbc.core.RowMapper
import org.springframework.security.core.annotation.AuthenticationPrincipal
import org.springframework.security.oauth2.core.oidc.user.OidcUser
import org.springframework.stereotype.Service
import org.springframework.web.bind.annotation.GetMapping
import org.springframework.web.bind.annotation.RestController
import org.springframework.web.server.ResponseStatusException
import java.time.Clock
import java.time.OffsetDateTime
import java.util.UUID

data class RecallProgress(val moduleId:String,val available:Int,val reviewed:Int,val newCards:Int,
    val revised:Int,val due:Int,val difficult:Int,val assisted:Int)
data class InsightNote(val id:String,val title:String)
data class InsightAction(val reason:String,val cardId:String,val moduleId:String,val prompt:String,
    val notes:List<InsightNote>,val mode:String?=null,val labPath:String?=null)
data class CriterionInsight(val id:String,val criterion:String?,val status:String)
data class RehearsalInsight(val cardId:String,val moduleId:String,val mode:String,val labPath:String?,
    val criteria:List<CriterionInsight>)
data class ProgressInsights(val releaseId:String?,val role:String,val studyPlan:StudyPlan,
    val modules:List<RecallProgress>,val unavailableModules:Int,val practiceAvailable:Boolean,
    val rehearsals:List<RehearsalInsight>,val actions:List<InsightAction>)
internal data class RecallRecord(val cardId:String,val moduleId:String,val prior:Boolean,
    val rating:String?,val assisted:Boolean,val dueAt:OffsetDateTime?) {
    val reviewed get()=rating!=null
    val revised get()=!reviewed && prior
    val difficult get()=rating in setOf("Again","Hard")
    fun due(now:OffsetDateTime)=dueAt?.let { !it.isAfter(now) }==true
}
internal fun recallProgress(module:String,records:List<RecallRecord>,now:OffsetDateTime)=RecallProgress(module,
    records.size,records.count { it.reviewed },records.count { !it.reviewed && !it.prior },
    records.count { it.revised },records.count { it.due(now) },records.count { it.difficult },
    records.count { it.reviewed && it.assisted })

internal fun indicatorInsight(id:String,criterion:String,observations:Map<String,String>):CriterionInsight {
    val status=observations[id] ?: "not-practised"
    // Never turn a progress report into an answer bank for unseen rehearsal prompts.
    return CriterionInsight(id,criterion.takeIf { status!="not-practised" },status)
}

@Service
@ConditionalOnProperty(name=["eim.learner.enabled"],havingValue="true")
class ProgressInsightsStore(private val jdbc:JdbcTemplate,private val clock:Clock,private val study:StudyStore) {
    /** Called inside the shared publication transaction. Scope is always the authenticated account. */
    fun report(account:UUID,s:ContentSnapshot?):ProgressInsights {
        val role=jdbc.query("SELECT target_role FROM learner_account WHERE account_id=? AND active FOR UPDATE",
            RowMapper { r,_->r.getString(1) },account).singleOrNull() ?: throw ResponseStatusException(HttpStatus.FORBIDDEN)
        val studyPlan=study.plan(account)
        if(s==null)return ProgressInsights(null,role,studyPlan,emptyList(),0,false,emptyList(),emptyList())
        val now=OffsetDateTime.now(clock)
        // Schedule (across releases) is reusable only for the exact current revision.
        // Latest rating and assistance are not aggregated into a skill score.
        val records=jdbc.query("""SELECT c.card_id,c.module_id,a.rating,a.assisted,a.due_at,
            EXISTS(SELECT 1 FROM preview_review_attempt h WHERE h.account_id=? AND h.card_id=c.card_id) prior
            FROM preview_card_revision c
            LEFT JOIN LATERAL (SELECT rating,assisted,due_at FROM preview_review_attempt a
                WHERE a.account_id=? AND a.card_id=c.card_id AND a.revision=c.revision
                ORDER BY a.reviewed_at DESC,a.snapshot_sha,a.item_id DESC LIMIT 1) a ON true
            WHERE c.snapshot_sha=? ORDER BY c.card_id""",RowMapper { r,_->RecallRecord(r.getString("card_id"),
                r.getString("module_id"),r.getBoolean("prior"),r.getString("rating"),r.getBoolean("assisted"),
                r.getObject("due_at",OffsetDateTime::class.java)) },account,account,s.snapshotSha)
        val modules=records.groupBy { it.moduleId }.toSortedMap().map { (id,cards)->recallProgress(id,cards,now) }
        val unavailable=s.catalogue.array("modules").count { it.string("availability")=="unavailable" }
        val rehearsals=if(available(s)) rehearsalInsights(account,s,role) else emptyList()
        val inPlan:(String)->Boolean = { studyPlan.scope=="all" || it in studyPlan.moduleIds }
        val scoped=records.filter { inPlan(it.moduleId) }
        val actions=mutableListOf<InsightAction>()
        fun add(id:String,reason:String,mode:String?=null,path:String?=null) {
            if(actions.any { it.cardId==id && it.mode==mode && it.labPath==path })return
            val card=s.cards.getValue(id)
            actions+=InsightAction(reason,id,card.string("module_id"),card.string("prompt"),
                s.relatedNotes(id).map { InsightNote(it.string("id"),it.string("title")) },mode,path)
        }
        // Bounded, deterministic suggestions, not a prediction of interview performance.
        scoped.filter { it.due(now) }.sortedWith(compareBy<RecallRecord> { it.dueAt }.thenBy { it.cardId })
            .take(2).forEach { add(it.cardId,"due") }
        rehearsals.filter { inPlan(it.moduleId) && it.criteria.any { c->c.status=="needs-practice" } }
            .take(2).forEach { add(it.cardId,"rehearsal-gap",it.mode,it.labPath) }
        scoped.filter { it.revised }.take(2).forEach { add(it.cardId,"revised") }
        scoped.filter { it.difficult || (it.reviewed && it.assisted) }.take(2)
            .forEach { add(it.cardId,if(it.difficult)"recall-difficulty" else "assisted") }
        rehearsals.filter { inPlan(it.moduleId) && it.criteria.any { c->c.status=="not-practised" || c.status=="not-observed" } }
            .take(2).forEach { add(it.cardId,"rehearsal-unobserved",it.mode,it.labPath) }
        scoped.filter { !it.reviewed && !it.prior }.take(2).forEach { add(it.cardId,"new") }
        return ProgressInsights(s.releaseId,role,studyPlan,modules,unavailable,available(s),rehearsals,actions.take(8))
    }

    private data class Saved(val cardId:String,val path:String?,val observations:Map<String,String>)
    private fun rehearsalInsights(account:UUID,s:ContentSnapshot,role:String):List<RehearsalInsight> {
        // Latest reviewed step per card/path in the current exact release and role.
        // A skip, prompt, or unfinished debrief cannot replace a saved observation.
        // Earlier reviewed steps remain valid even when the rest of a session was abandoned.
        val saved=jdbc.query("""SELECT DISTINCT ON (i.card_id,r.lab_path) i.card_id,r.lab_path,i.observations
            FROM learner_rehearsal_item i JOIN learner_rehearsal r USING(account_id,rehearsal_id,release_id,snapshot_sha)
            JOIN preview_card_revision c ON c.snapshot_sha=i.snapshot_sha AND c.card_id=i.card_id AND c.revision=i.revision
            WHERE i.account_id=? AND i.release_id=? AND i.snapshot_sha=? AND r.target_role=?
            AND i.kind='card' AND i.phase='REVIEWED'
            ORDER BY i.card_id,r.lab_path,r.created_at DESC,r.rehearsal_id DESC""",RowMapper { row,_->
                val json=parse(row.getString("observations"))
                Saved(row.getString("card_id"),row.getString("lab_path"),json.propertyNames().associateWith { json.string(it) })
            },account,s.releaseId,s.snapshotSha,role).associateBy { it.cardId to it.path }
        fun group(id:String,mode:String,path:String?):RehearsalInsight {
            val card=s.cards.getValue(id)
            val observations=saved[id to path]?.observations.orEmpty()
            return RehearsalInsight(id,card.string("module_id"),mode,path,criteria(card,role,path).map {
                indicatorInsight(it.string("id"),it.string("criterion"),observations)
            })
        }
        return plan("mock").mapNotNull { it.cardId }.map { group(it,"mock",null) }+
            listOf("lost-update","unsafe-publication").flatMap { path->plan("lab").mapNotNull { it.cardId }.map { group(it,"lab",path) } }
    }
}

@RestController
@ConditionalOnProperty(name=["eim.learner.enabled"],havingValue="true")
class ProgressInsightsController(private val learner:LearnerStore,private val releases:ReleaseStore,
    private val insights:ProgressInsightsStore,private val billing:com.zaratech.eim.billing.BillingStore) {
    @GetMapping("/api/v1/progress/insights")
    fun insights(@AuthenticationPrincipal principal:OidcUser):ResponseEntity<ProgressInsights> {
        val account=learner.account(principal)
        return releases.withOptionalActive { ResponseEntity.ok().cacheControl(CacheControl.noStore()).body(insights.report(account.id,it.takeIf { billing.allowed(account.id) })) }
    }
}
