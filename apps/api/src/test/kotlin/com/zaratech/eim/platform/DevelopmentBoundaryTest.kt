package com.zaratech.eim.platform

import org.junit.jupiter.api.Assertions.assertDoesNotThrow
import org.junit.jupiter.api.Assertions.assertThrows
import org.junit.jupiter.api.Test

class DevelopmentBoundaryTest {
    @Test
    fun `only explicitly isolated profiles may run`() {
        assertDoesNotThrow { DevelopmentBoundary.validate(setOf("local")) }
        assertDoesNotThrow { DevelopmentBoundary.validate(setOf("test")) }
        listOf(emptySet(), setOf("production"), setOf("local", "production"), setOf("local", "test"), setOf("staging"))
            .forEach { profiles ->
                assertThrows(IllegalArgumentException::class.java) { DevelopmentBoundary.validate(profiles) }
            }
    }
}
