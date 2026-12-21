package com.zaratech.eim.platform

import com.zaratech.eim.practice.*
import org.junit.jupiter.api.Assertions.*
import org.junit.jupiter.api.Test
import java.time.OffsetDateTime

class RehearsalPlanTest {
    @Test fun `sample mock follows canonical concept repair design and STAR sequence`() {
        assertEquals(listOf("P01-M01-CONCEPT-001","P01-M01-IMPLEMENT-002","P01-M01-DESIGN-001",null),plan("mock").map { it.cardId })
        assertEquals(28,plan("mock").sumOf { it.minutes })
        assertEquals("P01-M01-VERIFY-002",plan("lab").single().cardId)
    }
    @Test fun `design role probes and alternate practical criteria are explicit`() {
        val design="P01-M01-DESIGN-001"
        assertEquals(setOf("I01","I02","I05"),applicable(design,"Senior",null))
        assertEquals(setOf("I01","I02","I03","I05"),applicable(design,"Staff",null))
        assertEquals(setOf("I01","I02","I04","I05"),applicable(design,"Principal",null))
        val lab="P01-M01-VERIFY-002"
        assertEquals(setOf("I01","I02","I03","I04","I05","I06","I07"),applicable(lab,"Staff","lost-update"))
        assertEquals(setOf("I01","I02","I03","I04","I05","I08","I09"),applicable(lab,"Principal","unsafe-publication"))
    }
    @Test fun `timer excludes paused intervals and never subtracts time for clock reversal`() {
        val start=OffsetDateTime.parse("2026-12-21T10:00:00Z")
        assertEquals(0L,elapsedMillis(0,null,start.plusHours(1)))
        assertEquals(1500L,elapsedMillis(500,start,start.plusSeconds(1)))
        assertEquals(500L,elapsedMillis(500,null,start.plusHours(1)))
        assertEquals(500L,elapsedMillis(500,start,start.minusSeconds(1)))
    }
    @Test fun `STAR prompt selects only chosen audience section`() {
        val raw="intro\n## Senior — one\nA\n## Staff — two\nB\n## Principal — three\nC\n## Review guidance\nD"
        assertEquals("## Staff — two\nB",starPrompt(raw,"Staff"))
    }
}
