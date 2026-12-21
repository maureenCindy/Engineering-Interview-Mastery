package com.zaratech.eim.billing

import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty
import org.springframework.http.HttpStatus
import org.springframework.jdbc.core.JdbcTemplate
import org.springframework.jdbc.core.RowMapper
import org.springframework.stereotype.Service
import org.springframework.transaction.support.TransactionTemplate
import org.springframework.web.server.ResponseStatusException
import java.time.Clock
import java.time.OffsetDateTime
import java.time.ZoneOffset
import java.time.temporal.ChronoUnit
import java.util.UUID

/** Independent test ledger. The browser never sets paid dates, amounts, identity or provider refs. */
@Service
@ConditionalOnProperty(name=["eim.learner.enabled"],havingValue="true")
class SimulatedProvider(private val jdbc:JdbcTemplate,private val tx:TransactionTemplate,private val clock:Clock) {
    private fun now()=OffsetDateTime.ofInstant(clock.instant(),ZoneOffset.UTC).truncatedTo(ChronoUnit.MICROS)
    private fun conflict():Nothing=throw ResponseStatusException(HttpStatus.CONFLICT)
    private fun <T:Any> transaction(f:()->T):T=tx.execute { f() }!!
    private fun lockOwner(ref:String) {
        val found=jdbc.query("""SELECT a.account_id FROM billing_checkout c JOIN learner_account a USING(account_id)
            WHERE c.reference=? AND c.provider='simulator' AND a.active FOR UPDATE OF a""",RowMapper { r,_->r.getObject(1,UUID::class.java) },ref)
        if(found.isEmpty())throw ResponseStatusException(HttpStatus.NOT_FOUND)
    }
    internal fun initialize(c:Checkout) {
        transaction {
            lockOwner(c.reference)
            jdbc.update("""INSERT INTO billing_sim_subscription(reference,customer_ref,subscription_ref,plan_code,amount_minor,currency,state)
                VALUES(?,?,?,?,?,?,'PENDING') ON CONFLICT(reference) DO NOTHING""",
                c.reference,customer(c.account),"SUB-"+UUID.randomUUID(),c.offer.plan,c.offer.amountMinor,c.offer.currency)
        }
    }
    private fun read(ref:String,lock:Boolean=false):VerifiedSubscription {
        val s=jdbc.query("SELECT * FROM billing_sim_subscription WHERE reference=?"+if(lock)" FOR UPDATE" else "",
            RowMapper { r,_->VerifiedSubscription(r.getString("reference"),r.getString("customer_ref"),r.getString("subscription_ref"),
                r.getString("plan_code"),r.getLong("amount_minor"),r.getString("currency"),r.getString("state"),emptyList()) },ref)
            .singleOrNull()?:throw ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE)
        val payments=jdbc.query("SELECT * FROM billing_sim_payment WHERE reference=? ORDER BY period_start",
            RowMapper { r,_->PaidPeriod(r.getString("payment_ref"),r.getObject("period_start",OffsetDateTime::class.java),
                r.getObject("period_end",OffsetDateTime::class.java),r.getLong("amount_minor"),r.getString("currency"),r.getBoolean("revoked")) },ref)
        return s.copy(periods=payments)
    }
    // Ephemeral fault switch for deterministic test-only unavailable-provider
    // scenarios. Provider financial records remain durable and unchanged.
    private val unavailable=java.util.concurrent.ConcurrentHashMap.newKeySet<String>()
    internal fun verify(ref:String):VerifiedSubscription=transaction {
        if(ref in unavailable)throw ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE)
        read(ref,true)
    }
    private fun setState(ref:String,state:String){jdbc.update("UPDATE billing_sim_subscription SET state=? WHERE reference=?",state,ref)}
    private fun charge(s:VerifiedSubscription,start:OffsetDateTime) {
        jdbc.update("""INSERT INTO billing_sim_payment(payment_ref,reference,period_start,period_end,amount_minor,currency)
            VALUES(?,?,?,?,?,?)""","TX-"+UUID.randomUUID(),s.reference,start,start.plusMonths(1),s.amountMinor,s.currency)
        setState(s.reference,"ACTIVE")
    }
    internal fun event(ref:String,action:String):Unit=transaction {
        lockOwner(ref)
        val s=read(ref,true)
        when(action) {
            "verification-unavailable"->unavailable.add(ref)
            "verification-restored"->unavailable.remove(ref)
            "success"->if(s.state=="PENDING")charge(s,now()) else if(s.state!="ACTIVE")conflict()
            "historical-success"->if(s.state=="PENDING")charge(s,now().minusMonths(2)) else conflict()
            "failure"->if(s.state=="PENDING")setState(ref,"FAILED") else if(s.state!="FAILED")conflict()
            "renewal"->{
                // One next period per simulated trigger; no unbounded prepayment.
                if(s.state !in setOf("ACTIVE","PAST_DUE"))conflict()
                val last=s.periods.lastOrNull()?:conflict()
                if(s.periods.any { it.from.isAfter(now()) })conflict()
                charge(s,maxOf(now(),last.until))
            }
            "renewal-failed"->if(s.state in setOf("ACTIVE","PAST_DUE"))setState(ref,"PAST_DUE") else conflict()
            "refund"->{
                if(s.periods.isEmpty())conflict()
                jdbc.update("UPDATE billing_sim_payment SET revoked=true WHERE reference=?",ref)
                setState(ref,"REVOKED")
            }
            "cancel"->when(s.state) {
                "ACTIVE","PAST_DUE"->setState(ref,"NON_RENEWING")
                "NON_RENEWING","ENDED"->Unit
                "REVOKED"->setState(ref,"ENDED")
                else->conflict()
            }
            "end"->if(s.state=="NON_RENEWING" && s.periods.all { !it.until.isAfter(now()) })setState(ref,"ENDED") else conflict()
            else->throw ResponseStatusException(HttpStatus.UNPROCESSABLE_ENTITY)
        }
        Unit
    }
}
