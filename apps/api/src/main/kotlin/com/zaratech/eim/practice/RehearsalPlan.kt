package com.zaratech.eim.practice

import com.zaratech.eim.content.ContentSnapshot
import com.zaratech.eim.content.string
import com.zaratech.eim.content.array
import com.zaratech.eim.content.texts
import tools.jackson.databind.JsonNode
import java.time.Duration
import java.time.OffsetDateTime

internal data class PlannedStep(val cardId:String?,val minutes:Int)
internal fun plan(mode:String):List<PlannedStep> = when(mode) {
    "mock" -> listOf(PlannedStep("P01-M01-CONCEPT-001",3),PlannedStep("P01-M01-IMPLEMENT-002",7),
        PlannedStep("P01-M01-DESIGN-001",12),PlannedStep(null,6))
    "lab" -> listOf(PlannedStep("P01-M01-VERIFY-002",55))
    else -> error("Unsupported rehearsal mode")
}
internal fun available(s:ContentSnapshot?):Boolean = s!=null &&
    s.companions.keys.containsAll(setOf("candidate","starter","reference-guide","reference-code","interviewer","star")) &&
    (plan("mock")+plan("lab")).mapNotNull { it.cardId }.all { it in s.cards }

// Explicit selection follows the current authored guide and alternate lab path.
// Never interpret missing role indicators as failed or silently grade a different role.
internal fun applicable(cardId:String,role:String,labPath:String?):Set<String> = when(cardId) {
    "P01-M01-CONCEPT-001" -> setOf("I01","I02","I03","I04")
    "P01-M01-IMPLEMENT-002" -> setOf("I01","I02")
    "P01-M01-DESIGN-001" -> setOf("I01","I02","I05") + when(role) {
        "Staff" -> setOf("I03"); "Principal" -> setOf("I04"); else -> emptySet()
    }
    "P01-M01-VERIFY-002" -> setOf("I01","I02","I03","I04","I05",
        if(labPath=="unsafe-publication") "I09" else "I06") + when(role) {
        "Staff" -> setOf("I07"); "Principal" -> setOf("I08"); else -> emptySet()
    }
    else -> error("Unknown rehearsal card")
}
internal fun criteria(card:JsonNode,role:String,path:String?):List<JsonNode> =
    card.array("expected_indicators").filter { it.string("id") in applicable(card.string("id"),role,path) }
internal fun probes(card:JsonNode,role:String,path:String?):List<String> =
    card.array("follow_ups").filter { it.get("indicator_ids").texts().any { id -> id in applicable(card.string("id"),role,path) } }
        .map { it.string("prompt") }

internal fun starPrompt(raw:String,role:String):String {
    val marker="## $role —"
    val start=raw.indexOf(marker)
    require(start>=0)
    return raw.substring(start).substringBefore("\n## ").trim()
}
internal fun elapsedMillis(saved:Long,running:OffsetDateTime?,now:OffsetDateTime):Long =
    saved+(running?.let { Duration.between(it,now).toMillis().coerceAtLeast(0) } ?: 0)
