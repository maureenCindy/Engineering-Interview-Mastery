package com.zaratech.eim.content

import com.zaratech.eim.preview.DevelopmentFixture
import tools.jackson.core.StreamReadFeature
import tools.jackson.databind.JsonNode
import tools.jackson.databind.DeserializationFeature
import tools.jackson.databind.json.JsonMapper
import java.nio.file.Files
import java.nio.file.Path
import java.security.MessageDigest
import java.util.HexFormat

internal fun digest(bytes: ByteArray): String = HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(bytes))
internal fun digest(text: String) = digest(text.toByteArray(Charsets.UTF_8))
internal val strictJson = JsonMapper.builder().enable(StreamReadFeature.STRICT_DUPLICATE_DETECTION).enable(DeserializationFeature.FAIL_ON_TRAILING_TOKENS).build()
internal fun parse(text: String): JsonNode = strictJson.readTree(text)
internal fun JsonNode.string(key: String): String = get(key).let { require(it != null && it.isTextual) { "Missing text field: $key" }; it.asText() }
internal fun JsonNode.number(key: String): Int = get(key).let { require(it != null && it.isIntegralNumber && it.canConvertToInt()) { "Missing integer field: $key" }; it.asInt() }
internal fun JsonNode.array(key: String): List<JsonNode> = get(key).let { require(it != null && it.isArray) { "Missing array: $key" }; it.toList() }
internal fun JsonNode.keys(expected: Set<String>) { require(isObject && propertyNames().toSet() == expected) { "Unexpected object fields" } }
internal fun JsonNode.texts(): List<String> { require(isArray); return toList().map { require(it.isTextual); it.asText() } }

data class PracticeCompanion(val id:String,val moduleId:String,val path:String,val sha256:String,val raw:String)
data class ContentSnapshot(
    val releaseId: String, val snapshotSha: String, val profile: String, val versionLabel:String, val catalogue: JsonNode,
    val notes: Map<String, JsonNode>, val cards: Map<String, JsonNode>, val links: Map<String,List<String>>,
    val companions: Map<String,PracticeCompanion> = emptyMap()
) {
    fun relatedNotes(card: String) = links[card].orEmpty().map { notes.getValue(it) }
    fun relatedCards(note: String) = cards.values.filter { note in links[it.string("id")].orEmpty() }
}
internal data class Artifact(val kind: String, val id: String, val revision: Int, val module: String, val sha: String, val raw: String)
internal data class ContentBundle(val manifest: String, val validation: String, val version: String,
    val snapshot: ContentSnapshot, val artifacts: List<Artifact>) {
    companion object {
        private val sha = Regex("[0-9a-f]{64}")
        private val gitSha = Regex("[0-9a-f]{40}")
        private val idPattern = Regex("[A-Za-z0-9][A-Za-z0-9._-]{0,119}")
        private val modulePattern = Regex("[1-8]\\.[0-9]{2}")
        private val versionPattern = Regex("[A-Za-z0-9][A-Za-z0-9._-]{0,79}")
        private const val PRACTICE_DIGEST = "016d157131133ffda35faf28d42d527de53e8eec75e76ddceb3ebd636734be8f"
        private val companionPaths=mapOf(
            "candidate" to "scenarios/practical/1.01/calibration/CANDIDATE.md",
            "starter" to "scenarios/practical/1.01/calibration/CounterStarter.java",
            "reference-guide" to "scenarios/practical/1.01/README.md",
            "reference-code" to "scenarios/practical/1.01/LostUpdate.java",
            "interviewer" to "cards/01-concurrency/1.01/INTERVIEWER-GUIDE.md",
            "star" to "cards/01-concurrency/1.01/STAR-practice.md"
        )
        internal fun validatePractice(raw:String, claimed:String, profile:String, tree:String):Map<String,PracticeCompanion> {
            require(profile=="DEV_FIXTURE" && tree==DevelopmentFixture.SOURCE_TREE &&
                claimed==PRACTICE_DIGEST && digest(raw)==claimed) { "Unrecognized practice companion payload" }
            val root=parse(raw)
            root.keys(setOf("schemaVersion","sourceTree","companions"))
            require(root.number("schemaVersion")==1 && root.string("sourceTree")==tree)
            val entries=root.array("companions")
            require(entries.size==companionPaths.size)
            val records=entries.associate { entry ->
                entry.keys(setOf("id","moduleId","path","sha256","raw"))
                val id=entry.string("id"); val module=entry.string("moduleId"); val path=entry.string("path")
                val hash=entry.string("sha256");val text=entry.string("raw")
                require(companionPaths[id]==path && module=="1.01" && digest(text)==hash)
                id to PracticeCompanion(id,module,path,hash,text)
            }
            require(records.keys==companionPaths.keys)
            return records
        }
        const val BASELINE = "SYLLABUS-001 v1.0"
        const val PDF = "6256d98a78125064b939d3b6b8d9fb90c581da74d93b384c278eac74051c878b"

        fun load(path: Path, trusted: Set<String>): ContentBundle {
            require(!Files.isSymbolicLink(path) && Files.isRegularFile(path) && Files.size(path) in 1..32_000_000) { "Invalid release envelope file" }
            return validate(Files.readString(path),trusted)
        }

        fun validate(text: String, trusted: Set<String>): ContentBundle {
            require(text.toByteArray(Charsets.UTF_8).size in 1..32_000_000)
            val envelope = parse(text)
            val hasPractice=envelope.has("practice")
            envelope.keys(setOf("manifest","validation","projection") + if(hasPractice) setOf("practice") else emptySet())
            val manifest = envelope.string("manifest")
            val releaseId = digest(manifest)
            require(releaseId in trusted) { "Untrusted manifest digest" }
            val validation = envelope.string("validation")
            val projection = envelope.string("projection")
            val m = parse(manifest)
            m.keys(setOf("schemaVersion","profile","version","sourceCommit","sourceTree","baseline","baselinePdfSha256","projectionSha256","validationSha256","scope","approvalRef") + if(hasPractice) setOf("practiceSha256") else emptySet())
            require(m.number("schemaVersion") == 1 && m.string("baseline") == BASELINE && m.string("baselinePdfSha256") == PDF)
            val profile = m.string("profile")
            val version = m.string("version")
            val commit = m.string("sourceCommit")
            val tree = m.string("sourceTree")
            val snapshot = m.string("projectionSha256")
            require(versionPattern.matches(version) && gitSha.matches(commit) && gitSha.matches(tree) && sha.matches(snapshot))
            require(digest(projection) == snapshot && digest(validation) == m.string("validationSha256")) { "Release payload digest mismatch" }
            val scope = m.get("scope").texts()
            require(scope.isNotEmpty() && scope.distinct().size == scope.size && scope.all(modulePattern::matches))
            when(profile) {
                "DEV_FIXTURE" -> require(snapshot == DevelopmentFixture.FIXTURE_SHA256 &&
                    commit == DevelopmentFixture.SOURCE_COMMIT && tree == DevelopmentFixture.SOURCE_TREE &&
                    scope.toSet() == setOf("1.01","1.02") && m.get("approvalRef").isNull) { "Unrecognized development fixture" }
                "APPROVED_RELEASE" -> {
                    val ref = m.string("approvalRef")
                    require(ref.startsWith("docs/") && ref.endsWith(".md") && ref.split('/').none { it in setOf(".","..","") } &&
                        Regex("[A-Za-z0-9_./-]+").matches(ref))
                    require(snapshot != DevelopmentFixture.FIXTURE_SHA256) { "Development fixture cannot be promoted" }
                }
                else -> error("Unknown release profile")
            }
            val companions=if(hasPractice) validatePractice(envelope.string("practice"),m.string("practiceSha256"),profile,tree) else emptyMap()
            val report = parse(validation)
            require(report.get("valid").isBoolean && report.get("valid").asBoolean() && report.string("baseline") == BASELINE)
            val reportRows = report.array("modules")
            val reportById = reportRows.associateBy { it.string("module_id") }
            require(reportRows.size == 68 && reportById.size == 68)
            val root = parse(projection)
            root.keys(setOf("schemaVersion","sourceTree","catalogue","links","notes","cards"))
            require(root.number("schemaVersion")==1 && root.string("sourceTree")==tree)
            val catalogue = root.get("catalogue")
            require(catalogue.string("baseline")==BASELINE && catalogue.string("sourceCommit")==commit)
            val modules = catalogue.array("modules")
            val moduleById = modules.associateBy { it.string("id") }
            require(modules.size == 68 && moduleById.size == 68 && moduleById.keys == reportById.keys)
            require(modules.all { modulePattern.matches(it.string("id")) && it.string("title").isNotBlank() })
            val artifacts = mutableListOf<Artifact>()
            fun records(plural: String, kind: String): Map<String,JsonNode> {
                val entries = root.array(plural)
                require(entries.size <= 20_000)
                val records = entries.associate { entry ->
                    val id = entry.string("id"); val rev = entry.number("revision"); val module = entry.string("moduleId")
                    val raw = entry.string("raw"); val hash = entry.string("sha256")
                    require(idPattern.matches(id) && rev > 0 && module in scope && sha.matches(hash) && digest(raw)==hash)
                    val content = parse(raw)
                    require(content.string("id")==id && content.number("revision")==rev && content.string("module_id")==module &&
                        (kind=="card" || content.string("baseline")==BASELINE) && content.string("status")==entry.string("status") && entry.string("status")!="retired")
                    if (profile=="APPROVED_RELEASE") {
                        require(entry.string("status")=="approved")
                        val review=content.get("review")
                        require(review != null && review.isObject && listOf("technical","editorial").all { review.get(it).string("decision")=="pass" })
                        val path=entry.string("path")
                        require(path.startsWith("$plural/") && path.endsWith(".json") && path.split('/').none { it in setOf(".","..","") } &&
                            Regex("[A-Za-z0-9_./-]+").matches(path))
                    }
                    artifacts.add(Artifact(kind,id,rev,module,hash,raw))
                    id to content
                }
                require(records.size==entries.size) { "Duplicate artifact identity" }
                return records
            }
            val notes=records("notes","note"); val cards=records("cards","card")
            require(notes.size==catalogue.number("noteCount") && cards.size==catalogue.number("cardCount"))
            val edges=root.get("links")
            require(edges.isObject && edges.propertyNames().toSet()==cards.keys)
            val links=edges.propertyNames().associateWith { card ->
                val ids=edges.get(card).texts()
                require(ids.isNotEmpty() && ids.distinct().size==ids.size &&
                    ids.all { notes[it]?.string("module_id")==cards.getValue(card).string("module_id") }) { "Invalid teaching link" }
                ids
            }
            for ((mid,module) in moduleById) {
                val row=reportById.getValue(mid)
                if (mid !in scope) {
                    require(module.string("availability")=="unavailable" && module.number("notes")==0 && module.number("cards")==0)
                    continue
                }
                require(module.number("notes")==notes.values.count { it.string("module_id")==mid } &&
                    module.number("cards")==cards.values.count { it.string("module_id")==mid })
                val approved=profile=="APPROVED_RELEASE"
                val expectedLinks=row.array(if (approved) "eligible_card_links" else "provisional_card_links").associate {
                    it.string("card_id") to it.array("links").map { edge -> edge.string("note_id") }.toSet()
                }
                require(expectedLinks==links.filterKeys { cards.getValue(it).string("module_id")==mid }.mapValues { it.value.toSet() })
                if (approved) {
                    require(module.string("availability")=="released" && row.get("complete").asBoolean() &&
                        row.get("assessment_complete").asBoolean() && row.get("teaching_complete").asBoolean() && row.get("contextual_linkage_complete").asBoolean())
                    require(module.number("objectives")>0 && module.number("taught")==module.number("objectives") &&
                        module.number("assessed")==module.number("objectives") && row.number("approved_taught")==module.number("taught") &&
                        row.number("approved_covered")==module.number("assessed") &&
                        row.number("approved_denominator")==module.number("objectives") && row.number("approved_teaching_denominator")==module.number("objectives") &&
                        row.number("approved_notes")==module.number("notes") && row.number("eligible_card_denominator")==module.number("cards") &&
                        row.number("approved_linked_cards")==module.number("cards"))
                }
            }
            require(catalogue.number("provisionalTaught")==modules.sumOf { it.number("taught") } &&
                catalogue.number("provisionalAssessed")==modules.sumOf { it.number("assessed") } &&
                catalogue.number("objectiveCount")==modules.sumOf { it.number("objectives") })
            return ContentBundle(manifest,validation,version,ContentSnapshot(releaseId,snapshot,profile,version,catalogue,notes,cards,links,companions),artifacts)
        }
    }
}
