package com.zaratech.eim.learner

import com.zaratech.eim.content.ContentAccess
import com.zaratech.eim.content.ContentSnapshot
import com.zaratech.eim.content.ReleaseStore
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty
import org.springframework.http.CacheControl
import org.springframework.http.HttpStatus
import org.springframework.http.ResponseEntity
import org.springframework.security.core.annotation.AuthenticationPrincipal
import org.springframework.security.oauth2.core.oidc.user.OidcUser
import org.springframework.security.web.csrf.CsrfToken
import org.springframework.web.bind.annotation.*
import org.springframework.web.server.ResponseStatusException
import java.util.UUID

@RestController
@RequestMapping("/api/v1")
@ConditionalOnProperty(name = ["eim.learner.enabled"], havingValue = "true")
class LearnerController(private val store: LearnerStore, private val content: ContentAccess, private val releases:ReleaseStore, private val workspace:StudyStore,private val billing:com.zaratech.eim.billing.BillingStore) {
    private fun ok(value: Any?) = ResponseEntity.ok().cacheControl(CacheControl.noStore()).body(value)
    data class ProfileChange(val targetRole: String, val version: Long)
    data class Consult(val noteId: String)
    data class Reveal(val itemId: UUID)
    data class Review(val itemId: UUID, val version: Long, val requestKey: UUID, val rating: String)
    private fun profile(p: OidcUser, a: Learner) = mapOf("displayName" to (p.fullName ?: p.preferredUsername ?: "Learner"),
        "targetRole" to a.targetRole,"version" to a.version,"publisher" to releases.hasGrant(a.id),"premium" to billing.allowed(a.id))

    // The browser must pass the exact release returned with its prompt for
    // content-dependent operations. A stale tab cannot mutate a different revision.
    private fun <T:Any> active(account:UUID,release:String?, f:(ContentSnapshot)->T):T = content.withActive {
        billing.requirePremium(account)
        if(release!=it.releaseId) throw ResponseStatusException(HttpStatus.CONFLICT)
        f(it)
    }
    @GetMapping("/csrf")
    fun csrf(token: CsrfToken) = ok(mapOf("token" to token.token,"headerName" to token.headerName))

    @GetMapping("/me")
    fun me(@AuthenticationPrincipal p: OidcUser) = ok(profile(p,store.account(p)))

    @PatchMapping("/me/profile")
    fun profile(@AuthenticationPrincipal p: OidcUser, @RequestBody b: ProfileChange) =
        ok(profile(p,store.role(store.account(p).id,b.targetRole,b.version)))

    @GetMapping("/progress")
    fun progress(@AuthenticationPrincipal p: OidcUser) = store.account(p).let { a ->
        content.withActive { ok(store.progress(a.id,it)) }
    }

    data class QueueStart(val mode:String,val planVersion:Long,val requestKey:UUID)
    data class QueueStop(val version:Long)

    @GetMapping("/me/plan")
    fun plan(@AuthenticationPrincipal p:OidcUser) = ok(workspace.plan(store.account(p).id))

    @PutMapping("/me/plan")
    fun plan(@AuthenticationPrincipal p:OidcUser,@RequestBody b:StudyPlan,@RequestHeader("X-Content-Release",required=false) release:String?) =
        store.account(p).let { a -> active(a.id,release) { ok(workspace.savePlan(a.id,b,it)) } }

    @GetMapping("/study/bookmarks")
    fun bookmarks(@AuthenticationPrincipal p:OidcUser) = store.account(p).let { a ->
        releases.withOptionalActive { ok(workspace.bookmarks(a.id,it.takeIf { billing.allowed(a.id) })) }
    }

    @PutMapping("/study/bookmarks/{kind}/{id}")
    fun bookmark(@AuthenticationPrincipal p:OidcUser,@PathVariable kind:String,@PathVariable id:String,
        @RequestHeader("X-Content-Release",required=false) release:String?) =
        store.account(p).let { a -> active(a.id,release) { ok(workspace.bookmark(a.id,kind,id,it)) } }

    @DeleteMapping("/study/bookmarks/{kind}/{id}")
    fun unbookmark(@AuthenticationPrincipal p:OidcUser,@PathVariable kind:String,@PathVariable id:String) =
        ok(mapOf("removed" to workspace.removeBookmark(store.account(p).id,kind,id)))

    @GetMapping("/study/queue")
    fun queue(@AuthenticationPrincipal p:OidcUser) = store.account(p).let { a ->
        releases.withOptionalActive { ok(workspace.overview(a.id,it.takeIf { billing.allowed(a.id) })) }
    }

    @PostMapping("/study/queue")
    fun start(@AuthenticationPrincipal p:OidcUser,@RequestBody b:QueueStart,@RequestHeader("X-Content-Release",required=false) release:String?) =
        store.account(p).let { a -> active(a.id,release) { ok(workspace.start(a.id,it,b.mode,b.planVersion,b.requestKey)) } }

    @PostMapping("/study/queue/{id}/abandon")
    fun abandon(@AuthenticationPrincipal p:OidcUser,@PathVariable id:UUID,@RequestBody b:QueueStop) =
        store.account(p).let { a -> releases.withOptionalActive { ok(workspace.abandon(a.id,id,b.version)) } }

    @GetMapping("/preview/learner/cards/{id}/state")
    fun state(@AuthenticationPrincipal p: OidcUser,@PathVariable id: String,@RequestHeader("X-Content-Release",required=false) release:String?,@RequestHeader("X-Study-Queue",required=false) queue:UUID?) =
        store.account(p).let { a -> active(a.id,release){ ok(mapOf("item" to store.state(a.id,id,it,queue))) } }

    @PostMapping("/preview/learner/cards/{id}/attempt")
    fun attempt(@AuthenticationPrincipal p: OidcUser,@PathVariable id: String,@RequestHeader("X-Content-Release",required=false) release:String?,@RequestHeader("X-Study-Queue",required=false) queue:UUID?) =
        store.account(p).let { a -> active(a.id,release){ ok(store.attempt(a.id,id,it,queue)) } }

    @PostMapping("/preview/learner/cards/{id}/consult")
    fun consult(@AuthenticationPrincipal p: OidcUser,@PathVariable id: String,@RequestBody b: Consult,@RequestHeader("X-Content-Release",required=false) release:String?,@RequestHeader("X-Study-Queue",required=false) queue:UUID?) =
        store.account(p).let { a -> active(a.id,release){ ok(store.consult(a.id,id,b.noteId,it,queue)) } }

    @PostMapping("/preview/learner/cards/{id}/reveal")
    fun reveal(@AuthenticationPrincipal p: OidcUser,@PathVariable id: String,@RequestBody b: Reveal,@RequestHeader("X-Content-Release",required=false) release:String?,@RequestHeader("X-Study-Queue",required=false) queue:UUID?): ResponseEntity<Any> =
        store.account(p).let { a -> active(a.id,release) { s ->
            val item = store.reveal(a.id,id,b.itemId,s,queue)
            val c = s.cards.getValue(id)
            val answer = mapOf("recallAnswer" to c.get("recall_answer"),"answerFramework" to c.get("answer_framework"),
                "expectedIndicators" to c.get("expected_indicators"),"redFlags" to c.get("red_flags"),
                "followUps" to c.get("follow_ups"),"verification" to c.get("verification"))
            ok(mapOf("item" to item,"answer" to answer))
        } }

    @PostMapping("/preview/learner/cards/{id}/review")
    fun review(@AuthenticationPrincipal p: OidcUser,@PathVariable id: String,@RequestBody b: Review,@RequestHeader("X-Content-Release",required=false) release:String?,@RequestHeader("X-Study-Queue",required=false) queue:UUID?) =
        store.account(p).let { a -> active(a.id,release){ ok(store.review(a.id,id,b.itemId,b.version,b.requestKey,b.rating,it,queue)) } }
}
