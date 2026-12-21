package com.zaratech.eim.billing

import com.zaratech.eim.content.digest
import com.zaratech.eim.content.parse
import com.zaratech.eim.learner.LearnerStore
import jakarta.servlet.http.HttpServletRequest
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty
import org.springframework.http.CacheControl
import org.springframework.http.HttpStatus
import org.springframework.http.ResponseEntity
import org.springframework.security.core.annotation.AuthenticationPrincipal
import org.springframework.security.oauth2.core.oidc.user.OidcUser
import org.springframework.web.bind.annotation.*
import org.springframework.web.server.ResponseStatusException
import java.time.Clock
import java.util.UUID

@RestController
@ConditionalOnProperty(name=["eim.learner.enabled"],havingValue="true")
class BillingController(private val store:BillingStore,private val learners:LearnerStore,
    private val simulator:SimulatedProvider,private val config:BillingConfiguration,private val clock:Clock) {
    private fun ok(body:Any)=ResponseEntity.ok().cacheControl(CacheControl.noStore()).body(body)
    private fun enabled(){if(!config.enabled)throw ResponseStatusException(HttpStatus.NOT_FOUND)}
    data class Start(val offerVersion:String,val requestKey:UUID)
    data class Ref(val reference:String)
    data class Simulation(val reference:String,val action:String)
    private fun reconcile(ticket:Checkout) {
        // Independently fetch outside the account transaction. An intervening
        // notification/command invalidates the ticket before any write.
        val verified=simulator.verify(ticket.reference)
        if(!store.apply(ticket,verified))throw ResponseStatusException(HttpStatus.CONFLICT)
    }
    @GetMapping("/api/v1/billing/status")
    fun status(@AuthenticationPrincipal p:OidcUser)=ok(store.status(learners.account(p).id))
    @PostMapping("/api/v1/billing/checkout")
    fun checkout(@AuthenticationPrincipal p:OidcUser,@RequestBody body:Start):ResponseEntity<Any> {
        enabled()
        val account=learners.account(p).id
        val reserved=store.reserve(account,body.requestKey,body.offerVersion)
        if(reserved.created)simulator.initialize(reserved.checkout)
        // Starting or returning from checkout conveys no payment fact.
        return ok(store.status(account))
    }
    @PostMapping("/api/v1/billing/reconcile")
    fun check(@AuthenticationPrincipal p:OidcUser,@RequestBody body:Ref):ResponseEntity<Any> {
        enabled();val account=learners.account(p).id
        reconcile(store.beginReconcile(account,body.reference))
        return ok(store.status(account))
    }
    @PostMapping("/api/v1/billing/cancel")
    fun cancel(@AuthenticationPrincipal p:OidcUser,@RequestBody body:Ref):ResponseEntity<Any> {
        enabled();val account=learners.account(p).id
        val ticket=store.beginReconcile(account,body.reference,true)
        simulator.event(ticket.reference,"cancel")
        reconcile(ticket)
        return ok(store.status(account))
    }
    // Only a loopback simulator-mode route, not a provider payment endpoint.
    // Mutates the independent test ledger only. No entitlement can be set here.
    @PostMapping("/api/v1/billing/simulate")
    fun simulate(@AuthenticationPrincipal p:OidcUser,@RequestBody body:Simulation):ResponseEntity<Any> {
        enabled();val account=learners.account(p).id
        if(body.action !in setOf("success","historical-success","failure","renewal","renewal-failed","refund","end","verification-unavailable","verification-restored"))
            throw ResponseStatusException(HttpStatus.UNPROCESSABLE_ENTITY)
        store.own(account,body.reference)
        simulator.event(body.reference,body.action)
        return ok(mapOf("simulated" to true))
    }
    @PostMapping("/api/v1/billing/webhooks/paystack")
    fun webhook(request:HttpServletRequest):ResponseEntity<Any> {
        enabled()
        val raw=request.inputStream.readNBytes(65537)
        if(raw.size>65536)throw ResponseStatusException(HttpStatus.PAYLOAD_TOO_LARGE)
        if(!PaystackSignature.verify(raw,request.getHeader("Paystack-Signature"),mapOf(config.keyId to config.signingSecret),clock.instant()))
            throw ResponseStatusException(HttpStatus.UNAUTHORIZED)
        val body=try { parse(raw.toString(Charsets.UTF_8)) } catch(_:Exception) { throw ResponseStatusException(HttpStatus.BAD_REQUEST) }
        val data=body.get("data")
        val event=body.get("event")?.asText()
        val reference=data?.get("reference")?.asText()
        // Deliberately a synthetic event envelope; real Paystack normalization
        // must be vetted against actual test subscription/invoice payloads.
        if(data?.get("domain")?.asText()!="test" || data.get("provider")?.asText()!="simulator" ||
            event !in setOf("charge.success","invoice.update","invoice.payment_failed","subscription.not_renew","subscription.disable","refund.processed") ||
            reference==null || !reference.matches(Regex("eim-[0-9a-f-]{36}")))
            throw ResponseStatusException(HttpStatus.UNPROCESSABLE_ENTITY)
        val ticket=store.notify(reference,digest(raw),event!!)
        // Inbox is committed first. A timeout leaves the generation pending and
        // a repeated signed delivery or explicit refresh may safely reconcile.
        if(ticket!=null)reconcile(ticket)
        return ok(mapOf("accepted" to true))
    }
    @GetMapping("/api/v1/ops/billing/reconciliation")
    fun ops(@AuthenticationPrincipal p:OidcUser)=ok(store.reconciliation(learners.account(p).id))
}
