package com.zaratech.eim.preview

import org.springframework.beans.factory.annotation.Value
import org.springframework.stereotype.Component
import tools.jackson.databind.JsonNode
import tools.jackson.databind.ObjectMapper
import java.nio.file.Files
import java.nio.file.Path
import java.security.MessageDigest
import java.util.HexFormat

/** Local-only adapter. Never reads or publishes canonical records at runtime. */
@Component
class DevelopmentFixture(@Value("\${eim.preview.fixture:}") file: String, mapper: ObjectMapper) {
    private val root: JsonNode? = if (file.isBlank()) null else load(Path.of(file), mapper)
    val available: Boolean get() = root != null
    val catalogue: JsonNode? get() = root?.get("catalogue")
    val notes = records("notes")
    val cards = records("cards")

    private fun records(kind: String): Map<String, JsonNode> =
        root?.get(kind)?.associate { entry ->
            val raw = entry.get("raw").asText()
            require(digest(raw.toByteArray(Charsets.UTF_8)) == entry.get("sha256").asText())
            val content = ObjectMapper().readTree(raw)
            require(content.get("id").asText() == entry.get("id").asText())
            require(content.get("revision").asInt() == entry.get("revision").asInt())
            require(content.get("module_id").asText() == entry.get("moduleId").asText())
            content.get("id").asText() to content
        } ?: emptyMap()

    fun relatedNotes(cardId: String): List<JsonNode> =
        root?.get("links")?.get(cardId)?.mapNotNull { notes[it.asText()] } ?: emptyList()

    fun relatedCards(noteId: String): List<JsonNode> =
        cards.values.filter { card -> relatedNotes(card.get("id").asText()).any { it.get("id").asText() == noteId } }

    companion object {
        const val SOURCE_COMMIT = "bce19a4fc8578870c35ce8bb4121734b4eb2f278"
        const val SOURCE_TREE = "cc66782fb659419f8e9b38338209bebacdfc2bf4"
        const val FIXTURE_SHA256 = "3a5a155a7af44f08eafa6bde742c1fde7b98d1c4cee05a72335839c5147c1ecc"
        private fun digest(bytes: ByteArray): String = HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(bytes))
        private fun load(path: Path, mapper: ObjectMapper): JsonNode {
            require(Files.isRegularFile(path) && Files.size(path) in 1..2_000_000) { "Missing or oversized development fixture" }
            val bytes = Files.readAllBytes(path)
            require(digest(bytes) == FIXTURE_SHA256) { "Development fixture digest mismatch" }
            val root = mapper.readTree(bytes)
            require(root.get("schemaVersion").asInt() == 1 && root.get("sourceTree").asText() == SOURCE_TREE)
            val catalogue = root.get("catalogue")
            require(catalogue.get("sourceCommit").asText() == SOURCE_COMMIT && catalogue.get("modules").size() == 68)
            require(root.get("notes").size() == 20 && root.get("cards").size() == 26)
            return root
        }
    }
}
