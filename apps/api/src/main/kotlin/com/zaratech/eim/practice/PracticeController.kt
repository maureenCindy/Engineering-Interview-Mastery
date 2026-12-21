package com.zaratech.eim.practice

import com.zaratech.eim.learner.LearnerStore
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty
import org.springframework.http.CacheControl
import org.springframework.http.ResponseEntity
import org.springframework.security.core.annotation.AuthenticationPrincipal
import org.springframework.security.oauth2.core.oidc.user.OidcUser
import org.springframework.web.bind.annotation.*
import java.util.UUID

@RestController
@RequestMapping("/api/v1/practice/stories")
@ConditionalOnProperty(name=["eim.learner.enabled"],havingValue="true")
class PracticeController(private val learners:LearnerStore,private val stories:StoryStore) {
    data class Create(val requestKey:UUID,val draft:StoryDraft)
    data class Update(val version:Long,val draft:StoryDraft)
    private fun ok(value:Any) = ResponseEntity.ok().cacheControl(CacheControl.noStore()).body(value)

    @GetMapping
    fun list(@AuthenticationPrincipal p:OidcUser) = ok(stories.list(learners.account(p).id))
    @GetMapping("/{id}")
    fun get(@AuthenticationPrincipal p:OidcUser,@PathVariable id:UUID) = ok(stories.get(learners.account(p).id,id))
    @GetMapping("/export")
    fun export(@AuthenticationPrincipal p:OidcUser) = ok(mapOf("formatVersion" to 1,"stories" to stories.export(learners.account(p).id)))
    @PostMapping
    fun create(@AuthenticationPrincipal p:OidcUser,@RequestBody b:Create) = ok(stories.create(learners.account(p).id,b.requestKey,b.draft))
    @PutMapping("/{id}")
    fun update(@AuthenticationPrincipal p:OidcUser,@PathVariable id:UUID,@RequestBody b:Update) = ok(stories.update(learners.account(p).id,id,b.version,b.draft))
    @DeleteMapping("/{id}")
    fun delete(@AuthenticationPrincipal p:OidcUser,@PathVariable id:UUID,@RequestParam version:Long) = ok(mapOf("deleted" to stories.delete(learners.account(p).id,id,version)))
}
