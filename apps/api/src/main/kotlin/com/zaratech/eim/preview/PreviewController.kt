package com.zaratech.eim.preview

import jakarta.servlet.http.HttpServletRequest
import com.zaratech.eim.content.ContentAccess
import com.zaratech.eim.content.ContentSnapshot
import com.zaratech.eim.learner.LearnerStore
import org.springframework.beans.factory.ObjectProvider
import org.springframework.security.core.context.SecurityContextHolder
import org.springframework.security.oauth2.core.oidc.user.OidcUser
import org.springframework.beans.factory.annotation.Value
import org.springframework.http.CacheControl
import org.springframework.http.HttpStatus
import org.springframework.http.ResponseEntity
import org.springframework.web.bind.annotation.*
import org.springframework.web.server.ResponseStatusException
import tools.jackson.databind.JsonNode
import java.util.UUID

@RestController
@RequestMapping("/api/v1/preview")
class PreviewController(private val content: ContentAccess, private val learners:ObjectProvider<LearnerStore>, private val billing:ObjectProvider<com.zaratech.eim.billing.BillingStore>, @Value("\${eim.learner.enabled:false}") private val learnerEnabled: Boolean) {
    private fun missing(): Nothing = throw ResponseStatusException(HttpStatus.NOT_FOUND)
    private fun conflict(): Nothing = throw ResponseStatusException(HttpStatus.CONFLICT)
    private fun ok(data: Any) = ResponseEntity.ok().cacheControl(CacheControl.noStore()).body(data)
    private fun node(n: JsonNode, key: String) = n.get(key)
    private fun text(n: JsonNode, key: String) = node(n, key).asText()
    private fun select(n: JsonNode, vararg fields: Pair<String, String>): Map<String, JsonNode> =
        fields.associate { (out, input) -> out to node(n, input) }
    private fun noteSummary(n: JsonNode) = select(n, "id" to "id", "title" to "title",
        "revision" to "revision", "readingMinutes" to "reading_minutes", "technologyScope" to "technology_scope")
    private fun cardSummary(c: JsonNode) = select(c, "id" to "id", "revision" to "revision", "type" to "type",
        "targetLevels" to "target_levels", "prompt" to "prompt")

    private fun <T:Any> read(f:(ContentSnapshot)->T):T = content.withActive { snapshot ->
        if (learnerEnabled) {
            val principal=SecurityContextHolder.getContext().authentication?.principal as? OidcUser
                ?: throw ResponseStatusException(HttpStatus.UNAUTHORIZED)
            val a=learners.getObject().account(principal)
            billing.getObject().requirePremium(a.id)
        }
        f(snapshot)
    }

    @GetMapping("/catalogue")
    fun catalogue() = read { s -> ok(s.catalogue.propertyNames().associateWith { s.catalogue.get(it) } +
        mapOf("releaseId" to s.releaseId,"releaseVersion" to s.versionLabel,"releaseProfile" to s.profile)) }

    @GetMapping("/modules/{id}")
    fun module(@PathVariable id: String): ResponseEntity<Any> = read { fixture ->
        val module = fixture.catalogue.get("modules").firstOrNull { text(it, "id") == id } ?: missing()
        if (text(module, "availability") == "unavailable") missing()
        ok(mapOf("module" to module,
            "notes" to fixture.notes.values.filter { text(it, "module_id") == id }.map(::noteSummary),
            "cards" to fixture.cards.values.filter { text(it, "module_id") == id }.map(::cardSummary)))
    }

    @GetMapping("/notes/{id}")
    fun note(@PathVariable id: String,@RequestHeader("X-Content-Release",required=false) release:String?): ResponseEntity<Any> = read { fixture ->
        if(release != null && release != fixture.releaseId) conflict()
        val n = fixture.notes[id] ?: missing()
        ok(noteSummary(n) + select(n, "sections" to "sections", "relevance" to "relevance",
            "references" to "references") + mapOf("relatedCards" to fixture.relatedCards(id).map(::cardSummary),"releaseId" to fixture.releaseId))
    }

    @GetMapping("/cards/{id}")
    fun card(@PathVariable id: String): ResponseEntity<Any> = read { fixture ->
        val c = fixture.cards[id] ?: missing()
        ok(cardSummary(c) + select(c, "technologyScope" to "technology_scope") +
            mapOf("relatedNotes" to fixture.relatedNotes(id).map(::noteSummary), "releaseId" to fixture.releaseId))
    }

    // No learner identity, personal answers or durable progress. One attempt per
    // local session; replacing it invalidates earlier attempts.
    private data class Attempt(val cardId: String, val revision: Int, val token: String)
    data class Reveal(val attemptId: String)

    private fun requireLocalMutation(request: HttpServletRequest) {
        val origin = request.getHeader("Origin")
        val allowed = setOf("http://127.0.0.1:5173", "http://127.0.0.1:4173",
            "http://127.0.0.1:" + request.localPort)
        if ((origin != null && origin !in allowed) || request.getHeader("Sec-Fetch-Site") == "cross-site")
            throw ResponseStatusException(HttpStatus.FORBIDDEN)
    }

    @PostMapping("/cards/{id}/attempt")
    fun attempt(@PathVariable id: String, request: HttpServletRequest): ResponseEntity<Any> = read { fixture ->
        if (learnerEnabled) missing()
        requireLocalMutation(request)
        val c = fixture.cards[id] ?: missing()
        val attempt = Attempt(id, c.get("revision").asInt(), UUID.randomUUID().toString())
        request.getSession(true).setAttribute("previewAttempt", attempt)
        ok(mapOf("attemptId" to attempt.token))
    }

    @PostMapping("/cards/{id}/reveal")
    fun reveal(@PathVariable id: String, @RequestBody body: Reveal, request: HttpServletRequest): ResponseEntity<Any> = read { fixture ->
        if (learnerEnabled) missing()
        requireLocalMutation(request)
        val c = fixture.cards[id] ?: missing()
        val attempt = request.getSession(false)?.getAttribute("previewAttempt") as? Attempt ?: conflict()
        if (attempt.cardId != id || attempt.revision != c.get("revision").asInt() || attempt.token != body.attemptId) conflict()
        ok(select(c, "recallAnswer" to "recall_answer", "answerFramework" to "answer_framework",
            "expectedIndicators" to "expected_indicators", "redFlags" to "red_flags", "followUps" to "follow_ups",
            "verification" to "verification"))
    }
}
