package com.zaratech.eim.platform

import com.zaratech.eim.learner.Candidate
import com.zaratech.eim.learner.StudyPlan
import com.zaratech.eim.learner.eligibleCards
import org.junit.jupiter.api.Assertions.assertEquals
import org.junit.jupiter.api.Test
import java.time.OffsetDateTime

class StudySelectionTest {
    private val now=OffsetDateTime.parse("2026-12-21T09:00:00Z")
    private val candidates=listOf(
        Candidate("new-b","1.01",1,null,false),
        Candidate("future","1.01",1,now.plusSeconds(1),true),
        Candidate("changed","1.01",2,null,true),
        Candidate("due-tie-b","1.01",1,now,true),
        Candidate("due-tie-a","1.01",1,now,true),
        Candidate("due-older","1.01",1,now.minusDays(1),true),
        Candidate("other-module","1.02",1,now.minusDays(2),true),
        Candidate("new-a","1.01",1,null,false)
    )
    @Test fun `current due first oldest then stable ID followed by changed and new`() {
        val selected=eligibleCards(candidates,StudyPlan(scope="selected",moduleIds=listOf("1.01")),now)
        assertEquals(listOf("due-older","due-tie-a","due-tie-b","changed","new-a","new-b"),selected.map { it.cardId })
        assertEquals(listOf("due","due","due","relearn","new","new"),selected.map { it.reason })
    }
    @Test fun `unavailable selected module never silently broadens scope`() {
        assertEquals(emptyList<String>(),eligibleCards(candidates,StudyPlan(scope="selected",moduleIds=listOf("unavailable")),now).map { it.cardId })
        assertEquals("other-module",eligibleCards(candidates,StudyPlan(),now).first().cardId)
    }
}
