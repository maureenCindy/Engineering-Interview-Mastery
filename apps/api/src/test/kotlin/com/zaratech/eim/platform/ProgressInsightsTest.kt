package com.zaratech.eim.platform

import com.zaratech.eim.learner.*
import org.junit.jupiter.api.Assertions.*
import org.junit.jupiter.api.Test
import java.time.OffsetDateTime

class ProgressInsightsTest {
    private val now=OffsetDateTime.parse("2026-12-21T09:00:00Z")
    @Test fun `recall states count exact revisions and assistance independently`() {
        val cards=listOf(
            RecallRecord("new","1.01",false,null,false,null),
            RecallRecord("revised","1.01",true,null,false,null),
            RecallRecord("assisted","1.01",true,"Easy",true,now.plusDays(1)),
            RecallRecord("due","1.01",true,"Hard",false,now),
            RecallRecord("future","1.01",true,"Good",false,now.plusDays(1))
        )
        assertEquals(RecallProgress("1.01",5,3,1,1,1,1,1),recallProgress("1.01",cards,now))
    }
    @Test fun `unseen indicators remain distinct and do not expose reference text`() {
        assertEquals(CriterionInsight("I01",null,"not-practised"),indicatorInsight("I01","Reference criterion",emptyMap()))
        listOf("not-observed","needs-practice","self-observed").forEach { status->
            assertEquals(CriterionInsight("I01","Reference criterion",status),indicatorInsight("I01","Reference criterion",mapOf("I01" to status)))
        }
    }
}
