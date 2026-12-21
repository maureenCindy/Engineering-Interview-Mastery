package com.zaratech.eim.account

import org.junit.jupiter.api.Assertions.*
import org.junit.jupiter.api.Test
import java.time.Duration
import java.time.Instant

class AccountSecurityTest {
    @Test fun `identity marker is stable and separates issuer and subject`() {
        assertEquals(AccountIdentity("ab","c").marker,AccountIdentity("ab","c").marker)
        assertNotEquals(AccountIdentity("ab","c").marker,AccountIdentity("a","bc").marker)
        assertEquals(64,AccountIdentity("ab","c").marker.length)
    }
    @Test fun `recent and absolute authentication age fail closed at exact boundaries`() {
        val now=Instant.parse("2026-12-21T12:00:00Z")
        for(max in listOf(Duration.ofMinutes(5),Duration.ofHours(12))) {
            assertFalse(AuthenticationAge.acceptable(null,now,max))
            assertFalse(AuthenticationAge.acceptable(now.minus(max),now,max))
            assertTrue(AuthenticationAge.acceptable(now.minus(max).plusSeconds(1),now,max))
            assertFalse(AuthenticationAge.acceptable(now.plusSeconds(31),now,max))
        }
    }
    @Test fun `throttle bounds keys and requests and opens next minute`() {
        val limiter=LocalThrottle(2,2)
        assertTrue(limiter.allow("a",1));assertTrue(limiter.allow("a",1));assertFalse(limiter.allow("a",1))
        assertTrue(limiter.allow("b",1));assertFalse(limiter.allow("c",1))
        assertFalse(limiter.allow("a",0));assertTrue(limiter.allow("c",2))
    }
}
