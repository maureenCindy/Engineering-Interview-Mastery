package com.zaratech.eim.account

import com.zaratech.eim.learner.LearnerStore
import jakarta.servlet.http.HttpServletResponse
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty
import org.springframework.http.HttpStatus
import org.springframework.jdbc.core.JdbcTemplate
import org.springframework.jdbc.core.RowMapper
import org.springframework.jdbc.core.RowCallbackHandler
import org.springframework.security.oauth2.core.oidc.user.OidcUser
import org.springframework.stereotype.Service
import org.springframework.transaction.support.TransactionTemplate
import org.springframework.web.server.ResponseStatusException
import java.time.Clock
import java.time.OffsetDateTime
import java.util.UUID

@Service
@ConditionalOnProperty(name=["eim.learner.enabled"],havingValue="true")
class AccountRights(private val jdbc:JdbcTemplate,private val tx:TransactionTemplate,private val learners:LearnerStore,private val clock:Clock) {
    private fun lock(p:OidcUser):UUID {
        // Reuse the exact identity advisory lock in account provisioning so a
        // concurrent login cannot recreate the original issuer/subject.
        val a=learners.account(p).id
        if(jdbc.query("SELECT account_id FROM learner_account WHERE account_id=? AND active FOR UPDATE",
                RowMapper { r,_->r.getObject(1,UUID::class.java) },a).singleOrNull()==null)
            throw ResponseStatusException(HttpStatus.FORBIDDEN)
        return a
    }

    // Explicit field allowlist: never join canonical lesson/prompt/answer bodies,
    // operator audit, request keys, IdP claims or payment provider identifiers.
    private val exports=linkedMapOf(
        "profile" to "SELECT target_role,profile_version,created_at FROM learner_account WHERE account_id=?",
        "plan" to "SELECT pace,scope,version FROM learner_study_plan WHERE account_id=?",
        "planModules" to "SELECT module_id FROM learner_plan_module WHERE account_id=? ORDER BY module_id",
        "bookmarks" to "SELECT kind,artifact_id,revision,module_id,release_id,created_at FROM learner_bookmark WHERE account_id=? ORDER BY kind,artifact_id",
        "studyItems" to "SELECT item_id,card_id,revision,release_id,target_role,created_at,attempted_at,revealed_at,assisted,reviewed_at,invalidated_at,queue_id FROM preview_study_item WHERE account_id=? ORDER BY created_at,item_id",
        "reviews" to "SELECT item_id,card_id,revision,release_id,rating,assisted,target_role,reviewed_at,interval_minutes,due_at,scheduler_version FROM preview_review_attempt WHERE account_id=? ORDER BY reviewed_at,item_id",
        "reviewSchedule" to "SELECT card_id,revision,last_reviewed_at,due_at,interval_minutes,last_rating FROM preview_card_review_state WHERE account_id=? ORDER BY card_id,revision,snapshot_sha",
        "queues" to "SELECT queue_id,release_id,target_role,mode,status,cursor,size,created_at,ended_at FROM learner_study_queue WHERE account_id=? ORDER BY created_at,queue_id",
        "queueCards" to "SELECT queue_id,ordinal,release_id,card_id,revision,module_id,reason FROM learner_queue_card WHERE account_id=? ORDER BY queue_id,ordinal",
        "stories" to "SELECT story_id,title,target_role,situation,task,action,result,evidence,reflection,version,updated_at FROM learner_star_story WHERE account_id=? ORDER BY story_id",
        "rehearsals" to "SELECT rehearsal_id,release_id,mode,lab_path,target_role,status,cursor,size,created_at,ended_at FROM learner_rehearsal WHERE account_id=? ORDER BY created_at,rehearsal_id",
        "rehearsalItems" to "SELECT rehearsal_id,ordinal,kind,card_id,revision,module_id,phase,elapsed_ms,observations FROM learner_rehearsal_item WHERE account_id=? ORDER BY rehearsal_id,ordinal",
        "subscriptions" to "SELECT provider,offer_version,amount_minor,currency,provider_state,created_at,reconciled_at,current,cancel_pending FROM billing_checkout WHERE account_id=? ORDER BY created_at,reference",
        "paidPeriods" to """SELECT p.amount_minor,p.currency,p.period_start,p.period_end,p.revoked
            FROM billing_payment_fact p JOIN billing_checkout c ON c.reference=p.checkout_ref AND c.provider=p.provider
            WHERE c.account_id=? ORDER BY p.period_start,p.payment_ref"""
    )
    fun export(p:OidcUser,response:HttpServletResponse) {
        tx.executeWithoutResult {
            val a=lock(p)
            response.contentType="application/json;charset=UTF-8"
            response.setHeader("Cache-Control","no-store")
            response.setHeader("Content-Disposition","attachment; filename=eim-account-export.json")
            val writer=response.writer
            writer.write("{\"schemaVersion\":1,\"exportedAt\":\""+clock.instant()+"\"")
            for((name,query) in exports) {
                writer.write(",\"$name\":[")
                var first=true
                var rows=0
                jdbc.query({ con->con.prepareStatement("SELECT row_to_json(x)::text FROM ($query) x").apply { setObject(1,a);fetchSize=100 } },
                    RowCallbackHandler { r->
                        if(!first)writer.write(",")
                        first=false;writer.write(r.getString(1))
                        if(++rows%100==0 && writer.checkError())throw IllegalStateException("Export interrupted")
                    })
                writer.write("]")
            }
            writer.write("}")
            writer.flush()
        }
    }

    fun close(p:OidcUser) {
        tx.executeWithoutResult {
            val a=lock(p)
            val identity=AccountIdentity.from(p)
            // This path is intentionally local/test only. Never erase a real
            // payment obligation or imply external cancellation was confirmed.
            if(jdbc.queryForObject("SELECT EXISTS(SELECT 1 FROM billing_checkout WHERE account_id=? AND provider<>'simulator')",Boolean::class.java,a)==true)
                throw ResponseStatusException(HttpStatus.CONFLICT)
            jdbc.update("UPDATE learner_account SET active=false WHERE account_id=?",a)
            // The independent simulator is local to this same database. Account
            // locking coordinates initialization/effects with closure; discard
            // synthetic balances and stop all test renewals, no external money.
            jdbc.update("DELETE FROM billing_sim_payment WHERE reference IN (SELECT reference FROM billing_checkout WHERE account_id=?)",a)
            jdbc.update("DELETE FROM billing_sim_subscription WHERE reference IN (SELECT reference FROM billing_checkout WHERE account_id=?)",a)
            for(table in listOf("billing_notification","billing_payment_fact"))
                jdbc.update("DELETE FROM $table WHERE checkout_ref IN (SELECT reference FROM billing_checkout WHERE account_id=?)",a)
            for(table in listOf("billing_checkout","billing_customer","billing_operator_grant","content_operator_grant",
                "learner_rehearsal_item","learner_rehearsal","preview_review_attempt","preview_study_item","preview_card_review_state",
                "learner_queue_card","learner_study_queue","learner_bookmark","learner_plan_module","learner_study_plan","learner_story_key"))
                jdbc.update("DELETE FROM $table WHERE account_id=?",a)
            // A minimal pseudonymous publication audit remains; free-text reason
            // can contain personal material, so remove it for a closed operator.
            jdbc.update("UPDATE content_publication_audit SET reason='Account closed; reason removed' WHERE actor_id=?",a)
            jdbc.update("""UPDATE learner_account SET issuer='urn:eim:closed',subject=?,target_role='Senior',
                profile_version=0,closed_at=?,created_at=? WHERE account_id=?""",identity.marker,OffsetDateTime.now(clock),OffsetDateTime.now(clock),a)
        }
    }
}
