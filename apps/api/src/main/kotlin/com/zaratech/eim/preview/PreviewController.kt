package com.zaratech.eim.preview

import jakarta.servlet.http.HttpServletRequest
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
class PreviewController(private val fixture: DevelopmentFixture, @Value("\${eim.learner.enabled:false}") private val learnerEnabled: Boolean) {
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

    @GetMapping("/catalogue")
    fun catalogue() = ok(fixture.catalogue ?: missing())

    @GetMapping("/modules/{id}")
    fun module(@PathVariable id: String): ResponseEntity<Any> {
        val module = fixture.catalogue?.get("modules")?.firstOrNull { text(it, "id") == id } ?: missing()
        if (text(module, "availability") == "unavailable") missing()
        return ok(mapOf("module" to module,
            "notes" to fixture.notes.values.filter { text(it, "module_id") == id }.map(::noteSummary),
            "cards" to fixture.cards.values.filter { text(it, "module_id") == id }.map(::cardSummary)))
    }

    @GetMapping("/notes/{id}")
    fun note(@PathVariable id: String): ResponseEntity<Any> {
        val n = fixture.notes[id] ?: missing()
        return ok(noteSummary(n) + select(n, "sections" to "sections", "relevance" to "relevance",
            "references" to "references") + mapOf("relatedCards" to fixture.relatedCards(id).map(::cardSummary)))
    }

    @GetMapping("/cards/{id}")
    fun card(@PathVariable id: String): ResponseEntity<Any> {
        val c = fixture.cards[id] ?: missing()
        return ok(cardSummary(c) + select(c, "technologyScope" to "technology_scope") +
            mapOf("relatedNotes" to fixture.relatedNotes(id).map(::noteSummary)))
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
    fun attempt(@PathVariable id: String, request: HttpServletRequest): ResponseEntity<Any> {
        if (learnerEnabled) missing()
        requireLocalMutation(request)
        val c = fixture.cards[id] ?: missing()
        val attempt = Attempt(id, c.get("revision").asInt(), UUID.randomUUID().toString())
        request.getSession(true).setAttribute("previewAttempt", attempt)
        return ok(mapOf("attemptId" to attempt.token))
    }

    @PostMapping("/cards/{id}/reveal")
    fun reveal(@PathVariable id: String, @RequestBody body: Reveal, request: HttpServletRequest): ResponseEntity<Any> {
        if (learnerEnabled) missing()
        requireLocalMutation(request)
        val c = fixture.cards[id] ?: missing()
        val attempt = request.getSession(false)?.getAttribute("previewAttempt") as? Attempt ?: conflict()
        if (attempt.cardId != id || attempt.revision != c.get("revision").asInt() || attempt.token != body.attemptId) conflict()
        return ok(select(c, "recallAnswer" to "recall_answer", "answerFramework" to "answer_framework",
            "expectedIndicators" to "expected_indicators", "redFlags" to "red_flags", "followUps" to "follow_ups",
            "verification" to "verification"))
    }
}
