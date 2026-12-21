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
import java.util.UUID

@Service
@ConditionalOnProperty(name=["eim.learner.enabled"],havingValue="true")
class BillingStore(private val jdbc:JdbcTemplate,private val tx:TransactionTemplate,private val clock:Clock,
    private val config:BillingConfiguration) {
    private fun now()=OffsetDateTime.now(clock)
    private fun denied():Nothing=throw ResponseStatusException(HttpStatus.FORBIDDEN)
    private fun missing():Nothing=throw ResponseStatusException(HttpStatus.NOT_FOUND)
    private fun conflict():Nothing=throw ResponseStatusException(HttpStatus.CONFLICT)
    private fun invalid():Nothing=throw ResponseStatusException(HttpStatus.UNPROCESSABLE_ENTITY)
    private fun <T:Any> transaction(f:()->T):T=tx.execute { f() }!!
    private fun lock(account:UUID) {
        if(jdbc.query("SELECT account_id FROM learner_account WHERE account_id=? AND active FOR UPDATE",
                RowMapper { r,_->r.getObject(1,UUID::class.java) },account).singleOrNull()==null)denied()
    }
    private val mapper=RowMapper { r,_ -> Checkout(r.getString("reference"),r.getObject("account_id",UUID::class.java),
        r.getObject("request_key",UUID::class.java),TestOffer(r.getString("offer_version"),r.getString("plan_code"),
            r.getLong("amount_minor"),r.getString("currency")),r.getString("provider_state"),r.getString("subscription_ref"),
        r.getString("customer_ref"),r.getLong("generation"),r.getLong("reconciled_generation"),r.getBoolean("cancel_pending"),r.getBoolean("current"),r.getBoolean("safety_hold")) }
    private fun current(account:UUID)=jdbc.query("SELECT * FROM billing_checkout WHERE account_id=? AND provider=? AND current",
        mapper,account,config.mode).singleOrNull()
    private fun read(account:UUID,ref:String)=jdbc.query("SELECT * FROM billing_checkout WHERE account_id=? AND provider=? AND reference=?",
        mapper,account,config.mode,ref).singleOrNull()
    private fun periods(ref:String)=jdbc.query("SELECT * FROM billing_payment_fact WHERE checkout_ref=? AND provider=? ORDER BY period_start",
        RowMapper { r,_->PaidPeriod(r.getString("payment_ref"),r.getObject("period_start",OffsetDateTime::class.java),
            r.getObject("period_end",OffsetDateTime::class.java),r.getLong("amount_minor"),r.getString("currency"),r.getBoolean("revoked")) },ref,config.mode)
    private fun summary(c:Checkout?):BillingStatus {
        if(!config.enabled)return BillingStatus("disabled","PREVIEW",true,null,null,false,null,false,false)
        if(c==null)return BillingStatus(config.mode,"NOT_SUBSCRIBED",false,config.offer,null,false,null,false,false,canCheckout=true)
        val facts=periods(c.reference);val paid=if(c.safetyHold)Coverage(false,null) else access(c.state,facts,now())
        val state=if(c.safetyHold)"RECONCILING" else when(c.state) {
            "PENDING","FAILED","REVOKED"->c.state
            "PAST_DUE"->"PAST_DUE"
            "NON_RENEWING","ENDED"->if(paid.allowed)"CANCELLED" else "EXPIRED"
            else->if(paid.allowed)"ACTIVE" else "EXPIRED"
        }
        val end=paid.until?:facts.filterNot { it.revoked }.maxOfOrNull { it.until }
        return BillingStatus(config.mode,state,paid.allowed,c.offer,c.reference,c.subscription!=null,end?.toInstant()?.toString(),
            c.cancelPending,c.generation!=c.reconciled,
            c.state in setOf("FAILED","ENDED")&&!paid.allowed&&c.generation==c.reconciled&&!c.cancelPending,
            c.subscription!=null && c.state in setOf("ACTIVE","PAST_DUE","NON_RENEWING","REVOKED"),
            c.state in setOf("ACTIVE","PAST_DUE"),c.state=="NON_RENEWING"&&facts.all { !it.until.isAfter(now()) })
    }
    fun status(account:UUID):BillingStatus=transaction { lock(account);summary(current(account)) }

    // Called inside the caller's publication/learner transaction; the account
    // row serializes premium operations with verified billing state changes.
    fun allowed(account:UUID):Boolean=transaction { lock(account);summary(current(account)).premium }
    fun requirePremium(account:UUID) { if(!allowed(account))denied() }

    internal data class Reservation(val checkout:Checkout,val created:Boolean)
    internal fun reserve(account:UUID,key:UUID,offerVersion:String):Reservation=transaction {
        lock(account)
        if(!config.enabled)conflict()
        if(offerVersion!=config.offer.version)invalid()
        val previous=jdbc.query("SELECT * FROM billing_checkout WHERE account_id=? AND provider=? AND request_key=?",mapper,account,config.mode,key).singleOrNull()
        if(previous!=null) {
            if(previous.offer.version!=offerVersion || !previous.current)conflict()
            return@transaction Reservation(previous,false)
        }
        val old=current(account)
        if(old!=null) {
            // A confirmed terminal failure or ended subscription may be replaced
            // only after its paid access has ended. Never replace an uncertain
            // or still potentially-renewing subscription.
            if(old.state !in setOf("FAILED","ENDED") || summary(old).premium ||
                old.generation!=old.reconciled || old.cancelPending)conflict()
            jdbc.update("UPDATE billing_checkout SET current=false WHERE reference=?",old.reference)
        }
        val ref="eim-"+UUID.randomUUID()
        val offer=config.offer
        jdbc.update("""INSERT INTO billing_checkout(reference,account_id,provider,request_key,offer_version,plan_code,amount_minor,currency,generation)
            VALUES(?,?,?,?,?,?,?,?,1)""",ref,account,config.mode,key,offer.version,offer.plan,offer.amountMinor,offer.currency)
        Reservation(read(account,ref)!!,true)
    }

    internal fun own(account:UUID,ref:String):Checkout=transaction {
        lock(account)
        read(account,ref)?.takeIf { it.current }?:missing()
    }
    internal fun beginReconcile(account:UUID,ref:String,cancel:Boolean=false):Checkout=transaction {
        lock(account)
        val c=read(account,ref)?.takeIf { it.current }?:missing()
        if(cancel && (c.subscription==null || c.state !in setOf("ACTIVE","PAST_DUE","NON_RENEWING","REVOKED")))conflict()
        jdbc.update("UPDATE billing_checkout SET generation=generation+1,cancel_pending=cancel_pending OR ? WHERE reference=?",cancel,ref)
        read(account,ref)!!
    }

    internal fun notify(ref:String,fingerprint:String,event:String):Checkout?=tx.execute {
        val account=jdbc.query("SELECT account_id FROM billing_checkout WHERE provider=? AND reference=?",RowMapper { r,_->r.getObject(1,UUID::class.java) },config.mode,ref).singleOrNull()
            ?:return@execute null
        lock(account)
        val c=read(account,ref)?.takeIf { it.current }?:return@execute null
        val inserted=jdbc.update("""INSERT INTO billing_notification(provider,fingerprint,checkout_ref,event_type,generation)
            VALUES(?,?,?,?,?) ON CONFLICT(provider,fingerprint) DO NOTHING""",config.mode,fingerprint,ref,event,c.generation+1)
        if(inserted==1)jdbc.update("UPDATE billing_checkout SET generation=generation+1,safety_hold=safety_hold OR ? WHERE reference=?",event=="refund.processed",ref)
        val latest=read(account,ref)!!
        latest.takeIf { it.generation!=it.reconciled }
    }

    internal fun apply(ticket:Checkout,verified:VerifiedSubscription):Boolean=transaction {
        lock(ticket.account)
        val c=read(ticket.account,ticket.reference)?.takeIf { it.current }?:return@transaction false
        if(c.generation!=ticket.generation)return@transaction false
        if(c.reconciled==ticket.generation)return@transaction true
        // Only independently read provider facts can reach here. Validate all
        // identity, terms and immutable interval facts again at the write boundary.
        val o=c.offer
        if(verified.reference!=c.reference || verified.customerRef!=customer(c.account) ||
            verified.plan!=o.plan || verified.amountMinor!=o.amountMinor || verified.currency!=o.currency ||
            verified.state !in providerStates || !verified.subscriptionRef.matches(Regex("SUB-[A-Za-z0-9-]{1,100}")) ||
            (c.subscription!=null && (c.subscription!=verified.subscriptionRef || c.customer!=verified.customerRef)) ||
            verified.periods.size>1000 || verified.periods.any { it.amountMinor!=o.amountMinor || it.currency!=o.currency || !it.until.isAfter(it.from) } ||
            verified.periods.map { it.paymentRef }.toSet().size!=verified.periods.size ||
            verified.periods.map { it.from.toInstant() }.toSet().size!=verified.periods.size ||
            verified.periods.sortedBy { it.from }.zipWithNext().any { (a,b)->b.from.isBefore(a.until) } ||
            (verified.state in setOf("ACTIVE","PAST_DUE","NON_RENEWING","REVOKED") && verified.periods.isEmpty()) ||
            (verified.state in setOf("PENDING","FAILED") && verified.periods.isNotEmpty()))invalid()
        val existing=periods(c.reference).associateBy { it.paymentRef }
        // A stale/incomplete provider snapshot cannot remove an accepted fact.
        if(!verified.periods.map { it.paymentRef }.containsAll(existing.keys))invalid()
        for(p in verified.periods) {
            val prior=existing[p.paymentRef]
            if(prior!=null && (prior.from.toInstant()!=p.from.toInstant() || prior.until.toInstant()!=p.until.toInstant() ||
                    prior.amountMinor!=p.amountMinor || prior.currency!=p.currency || prior.revoked&&!p.revoked))invalid()
            if(prior==null) {
                if(jdbc.update("""INSERT INTO billing_payment_fact(provider,payment_ref,checkout_ref,period_start,period_end,amount_minor,currency,revoked)
                    VALUES(?,?,?,?,?,?,?,?) ON CONFLICT DO NOTHING""",config.mode,p.paymentRef,c.reference,p.from,p.until,p.amountMinor,p.currency,p.revoked)!=1)invalid()
            } else if(p.revoked&&!prior.revoked)jdbc.update("UPDATE billing_payment_fact SET revoked=true WHERE provider=? AND payment_ref=?",config.mode,p.paymentRef)
        }
        val bound=verified.periods.isNotEmpty() || c.subscription!=null
        if(bound) {
            jdbc.update("INSERT INTO billing_customer(provider,customer_ref,account_id) VALUES(?,?,?) ON CONFLICT DO NOTHING",
                config.mode,verified.customerRef,c.account)
            val owner=jdbc.query("SELECT account_id FROM billing_customer WHERE provider=? AND customer_ref=?",
                RowMapper { r,_->r.getObject(1,UUID::class.java) },config.mode,verified.customerRef).singleOrNull()
            if(owner!=c.account)invalid()
        }
        jdbc.update("""UPDATE billing_checkout SET subscription_ref=?,customer_ref=?,provider_state=?,
            reconciled_generation=generation,reconciled_at=?,safety_hold=false,cancel_pending=cancel_pending AND ? WHERE reference=?""",
            verified.subscriptionRef.takeIf { bound },verified.customerRef.takeIf { bound },verified.state,now(),
            verified.state !in setOf("NON_RENEWING","ENDED"),c.reference)
        true
    }

    fun reconciliation(account:UUID):Map<String,Long> = transaction {
        lock(account)
        if(jdbc.queryForObject("SELECT EXISTS(SELECT 1 FROM billing_operator_grant WHERE account_id=?)",Boolean::class.java,account)!=true)denied()
        val count=jdbc.queryForObject("SELECT count(*) FROM billing_checkout WHERE provider=? AND current AND generation<>reconciled_generation",Long::class.java,config.mode)!!
        mapOf("pendingReconciliation" to count)
    }
}
