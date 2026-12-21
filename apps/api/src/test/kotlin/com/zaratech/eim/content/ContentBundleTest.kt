package com.zaratech.eim.content

import org.junit.jupiter.api.Assertions.*
import org.junit.jupiter.api.Test

class ContentBundleTest {
    @Test fun `manifest trust checked separately from package integrity`() {
        val manifest = "{}"
        val data = """{"manifest":"{}","projection":"{}","validation":"{}"}"""
        assertTrue(assertThrows(IllegalArgumentException::class.java) {
            ContentBundle.validate(data,emptySet())
        }.message!!.contains("Untrusted"))
        assertThrows(IllegalArgumentException::class.java) {
            ContentBundle.validate(data,setOf(digest(manifest)))
        }
    }

    @Test fun `duplicate keys and trailing documents rejected`() {
        assertThrows(Exception::class.java) { parse("""{"field":1,"field":2}""") }
        assertThrows(Exception::class.java) { parse("""{}{}""") }
    }

    @Test fun `companion pack cannot be relabeled or substituted`() {
        val draft="{}"
        assertThrows(IllegalArgumentException::class.java) {
            ContentBundle.validatePractice(draft,digest(draft),"DEV_FIXTURE",com.zaratech.eim.preview.DevelopmentFixture.SOURCE_TREE)
        }
        assertThrows(IllegalArgumentException::class.java) {
            ContentBundle.validatePractice(draft,digest(draft),"APPROVED_RELEASE",com.zaratech.eim.preview.DevelopmentFixture.SOURCE_TREE)
        }
    }

    @Test fun `wrong payload digest rejected even if manifest independently trusted`() {
        val manifest = """{"schemaVersion":1,"profile":"DEV_FIXTURE","version":"test","sourceCommit":"${"a".repeat(40)}","sourceTree":"${"b".repeat(40)}","baseline":"${ContentBundle.BASELINE}","baselinePdfSha256":"${ContentBundle.PDF}","projectionSha256":"${"0".repeat(64)}","validationSha256":"${digest("{}")}","scope":["1.01","1.02"],"approvalRef":null}"""
        val data = strictJson.writeValueAsString(mapOf("manifest" to manifest,"projection" to "{}","validation" to "{}"))
        assertTrue(assertThrows(IllegalArgumentException::class.java) {
            ContentBundle.validate(data,setOf(digest(manifest)))
        }.message!!.contains("digest mismatch"))
    }
}
