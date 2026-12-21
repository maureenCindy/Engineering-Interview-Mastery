package com.zaratech.eim.billing

import java.time.OffsetDateTime
import java.util.UUID

data class TestOffer(val version:String="sandbox-monthly-v1",val plan:String="PLN_eim_simulated",
    val amountMinor:Long=10000,val currency:String="ZAR",val interval:String="monthly")
data class PaidPeriod(val paymentRef:String,val from:OffsetDateTime,val until:OffsetDateTime,
    val amountMinor:Long,val currency:String,val revoked:Boolean=false)
data class VerifiedSubscription(val reference:String,val customerRef:String,val subscriptionRef:String,
    val plan:String,val amountMinor:Long,val currency:String,val state:String,val periods:List<PaidPeriod>)
data class BillingStatus(val mode:String,val state:String,val premium:Boolean,val offer:TestOffer?,
    val checkoutRef:String?,val subscriptionBound:Boolean,val paidThrough:String?,val cancelPending:Boolean,
    val reconciliationPending:Boolean,val canCheckout:Boolean=false,val canCancel:Boolean=false,
    val canRenew:Boolean=false,val canEnd:Boolean=false)
internal data class Checkout(val reference:String,val account:UUID,val key:UUID,val offer:TestOffer,
    val state:String,val subscription:String?,val customer:String?,val generation:Long,val reconciled:Long,
    val cancelPending:Boolean,val current:Boolean,val safetyHold:Boolean)
internal data class Coverage(val allowed:Boolean,val until:OffsetDateTime?)

// Intervals are exclusive at the right boundary; merge only overlapping or
// touching verified non-reversed periods. Never add time to a replayed charge.
internal fun coverage(periods:List<PaidPeriod>,now:OffsetDateTime):Coverage {
    val valid=periods.filterNot { it.revoked }.sortedBy { it.from }
    var end:OffsetDateTime?=null
    for(p in valid) {
        if(end==null) {
            if(!now.isBefore(p.from) && now.isBefore(p.until))end=p.until
        } else if(!p.from.isAfter(end) && p.until.isAfter(end))end=p.until
        else if(p.from.isAfter(end))break
    }
    return Coverage(end!=null,end)
}
internal fun customer(account:UUID)="CUS-eim-$account"
internal val providerStates=setOf("PENDING","FAILED","ACTIVE","PAST_DUE","NON_RENEWING","ENDED","REVOKED")
internal fun access(state:String,periods:List<PaidPeriod>,now:OffsetDateTime):Coverage =
    if(state in setOf("ACTIVE","PAST_DUE","NON_RENEWING","ENDED")) coverage(periods,now) else Coverage(false,null)
