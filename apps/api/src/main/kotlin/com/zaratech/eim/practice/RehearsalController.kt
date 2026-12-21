package com.zaratech.eim.practice

import com.zaratech.eim.content.ReleaseStore
import com.zaratech.eim.learner.LearnerStore
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty
import org.springframework.http.CacheControl
import org.springframework.http.ResponseEntity
import org.springframework.security.core.annotation.AuthenticationPrincipal
import org.springframework.security.oauth2.core.oidc.user.OidcUser
import org.springframework.web.bind.annotation.*
import java.util.UUID

@RestController
@RequestMapping("/api/v1/practice/rehearsals")
@ConditionalOnProperty(name=["eim.learner.enabled"],havingValue="true")
class RehearsalController(private val learners:LearnerStore,private val releases:ReleaseStore,private val rehearsals:RehearsalStore,private val billing:com.zaratech.eim.billing.BillingStore) {
    data class Start(val requestKey:UUID,val mode:String,val labPath:String?,val releaseId:String)
    data class Command(val version:Long,val action:String,val releaseId:String,val observations:Map<String,String>?=null)
    private fun ok(value:Any) = ResponseEntity.ok().cacheControl(CacheControl.noStore()).body(value)

    @GetMapping
    fun library(@AuthenticationPrincipal p:OidcUser)=learners.account(p).let { a ->
        releases.withOptionalActive { ok(rehearsals.library(a.id,it.takeIf { billing.allowed(a.id) })) }
    }
    @GetMapping("/{id}")
    fun get(@AuthenticationPrincipal p:OidcUser,@PathVariable id:UUID)=learners.account(p).let { a ->
        releases.withOptionalActive { ok(rehearsals.get(a.id,id,it.takeIf { billing.allowed(a.id) })) }
    }
    @PostMapping
    fun start(@AuthenticationPrincipal p:OidcUser,@RequestBody b:Start)=learners.account(p).let { a ->
        releases.withOptionalActive { billing.requirePremium(a.id);ok(rehearsals.start(a.id,b.requestKey,b.mode,b.labPath,b.releaseId,it)) }
    }
    @PostMapping("/{id}/command")
    fun command(@AuthenticationPrincipal p:OidcUser,@PathVariable id:UUID,@RequestBody b:Command)=learners.account(p).let { a ->
        releases.withOptionalActive { if(b.action!="abandon")billing.requirePremium(a.id);ok(rehearsals.command(a.id,id,b.releaseId,b.version,b.action,b.observations,it)) }
    }
}
