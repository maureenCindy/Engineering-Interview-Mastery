package com.zaratech.eim.learner

import com.zaratech.eim.preview.DevelopmentFixture
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty
import org.springframework.http.CacheControl
import org.springframework.http.ResponseEntity
import org.springframework.security.core.annotation.AuthenticationPrincipal
import org.springframework.security.oauth2.core.oidc.user.OidcUser
import org.springframework.security.web.csrf.CsrfToken
import org.springframework.web.bind.annotation.*
import java.util.UUID

@RestController
@RequestMapping("/api/v1")
@ConditionalOnProperty(name = ["eim.learner.enabled"], havingValue = "true")
class LearnerController(private val store: LearnerStore, private val fixture: DevelopmentFixture) {
    private fun ok(value: Any?) = ResponseEntity.ok().cacheControl(CacheControl.noStore()).body(value)
    data class ProfileChange(val targetRole: String, val version: Long)
    data class Consult(val noteId: String)
    data class Reveal(val itemId: UUID)
    data class Review(val itemId: UUID, val version: Long, val requestKey: UUID, val rating: String)
    private fun profile(p: OidcUser, a: Learner) = mapOf("displayName" to (p.fullName ?: p.preferredUsername ?: "Learner"),
        "targetRole" to a.targetRole,"version" to a.version)

    @GetMapping("/csrf")
    fun csrf(token: CsrfToken) = ok(mapOf("token" to token.token,"headerName" to token.headerName))

    @GetMapping("/me")
    fun me(@AuthenticationPrincipal p: OidcUser) = ok(profile(p,store.account(p)))

    @PatchMapping("/me/profile")
    fun profile(@AuthenticationPrincipal p: OidcUser, @RequestBody b: ProfileChange) =
        ok(profile(p,store.role(store.account(p).id,b.targetRole,b.version)))

    @GetMapping("/progress")
    fun progress(@AuthenticationPrincipal p: OidcUser) = ok(store.progress(store.account(p).id))

    @GetMapping("/preview/learner/cards/{id}/state")
    fun state(@AuthenticationPrincipal p: OidcUser,@PathVariable id: String) =
        ok(mapOf("item" to store.state(store.account(p).id,id)))

    @PostMapping("/preview/learner/cards/{id}/attempt")
    fun attempt(@AuthenticationPrincipal p: OidcUser,@PathVariable id: String) = ok(store.attempt(store.account(p).id,id))

    @PostMapping("/preview/learner/cards/{id}/consult")
    fun consult(@AuthenticationPrincipal p: OidcUser,@PathVariable id: String,@RequestBody b: Consult) =
        ok(store.consult(store.account(p).id,id,b.noteId))

    @PostMapping("/preview/learner/cards/{id}/reveal")
    fun reveal(@AuthenticationPrincipal p: OidcUser,@PathVariable id: String,@RequestBody b: Reveal): ResponseEntity<Any> {
        val item = store.reveal(store.account(p).id,id,b.itemId)
        val c = fixture.cards.getValue(id)
        val answer = mapOf("recallAnswer" to c.get("recall_answer"),"answerFramework" to c.get("answer_framework"),
            "expectedIndicators" to c.get("expected_indicators"),"redFlags" to c.get("red_flags"),
            "followUps" to c.get("follow_ups"),"verification" to c.get("verification"))
        return ok(mapOf("item" to item,"answer" to answer))
    }

    @PostMapping("/preview/learner/cards/{id}/review")
    fun review(@AuthenticationPrincipal p: OidcUser,@PathVariable id: String,@RequestBody b: Review) =
        ok(store.review(store.account(p).id,id,b.itemId,b.version,b.requestKey,b.rating))
}
