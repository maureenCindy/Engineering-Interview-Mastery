package com.zaratech.eim.platform

import com.zaratech.eim.learner.FixedIntervalScheduler
import org.junit.jupiter.api.Test
import org.junit.jupiter.api.Assertions.assertEquals
import org.junit.jupiter.api.Assertions.assertThrows

class SchedulerTest {
    @Test fun `fixed intervals and assisted caps`() {
        val s = FixedIntervalScheduler
        assertEquals(10L,s.minutes("Again",10000,false))
        assertEquals(1440L,s.minutes("Hard",10000,false))
        assertEquals(1440L,s.minutes("Good",null,false))
        assertEquals(4320L,s.minutes("Easy",null,false))
        assertEquals(2880L,s.minutes("Good",10,false))
        assertEquals(4320L,s.minutes("Easy",10,false))
        assertEquals(43200L,s.minutes("Good",86400,false))
        assertEquals(86400L,s.minutes("Easy",86400,false))
        assertEquals(1440L,s.minutes("Easy",86400,true))
        assertEquals(10L,s.minutes("Again",null,true))
        assertThrows(IllegalArgumentException::class.java) { s.minutes("Unknown",null,false) }
    }
}
