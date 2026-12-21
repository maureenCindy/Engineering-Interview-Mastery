package com.zaratech.eim.content

import com.zaratech.eim.learner.LearnerStore
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty
import org.springframework.http.CacheControl
import org.springframework.http.ResponseEntity
import org.springframework.security.core.annotation.AuthenticationPrincipal
import org.springframework.security.oauth2.core.oidc.user.OidcUser
import org.springframework.web.bind.annotation.*

@RestController
@RequestMapping("/api/v1/ops/releases")
@ConditionalOnProperty(name = ["eim.learner.enabled"], havingValue = "true")
class PublishingController(private val releases:ReleaseStore,private val learners:LearnerStore) {
    private fun ok(value:Any)=ResponseEntity.ok().cacheControl(CacheControl.noStore()).body(value)
    @GetMapping fun list(@AuthenticationPrincipal p:OidcUser)=ok(releases.list(learners.account(p).id))
    @GetMapping("/{id}/preview") fun preview(@AuthenticationPrincipal p:OidcUser,@PathVariable id:String)=ok(releases.preview(learners.account(p).id,id))
    @PostMapping("/{id}/publish","/{id}/rollback","/{id}/revoke")
    fun change(@AuthenticationPrincipal p:OidcUser,@PathVariable id:String,@RequestBody command:PublicationCommand,
        request:jakarta.servlet.http.HttpServletRequest)=ok(releases.change(learners.account(p).id,id,request.requestURI.substringAfterLast('/'),command))
}
