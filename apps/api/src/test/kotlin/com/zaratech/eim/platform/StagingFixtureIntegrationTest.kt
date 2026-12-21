package com.zaratech.eim.platform

import com.zaratech.eim.content.ReleaseStore
import com.zaxxer.hikari.HikariDataSource
import org.flywaydb.core.Flyway
import org.junit.jupiter.api.Assertions.*
import org.junit.jupiter.api.Test
import org.junit.jupiter.api.condition.EnabledIfEnvironmentVariable
import org.springframework.jdbc.core.JdbcTemplate
import org.springframework.jdbc.support.JdbcTransactionManager
import org.springframework.mock.env.MockEnvironment
import org.springframework.transaction.support.TransactionTemplate
import java.nio.file.Path

/** Explicit destructive synthetic fixture test; never accepts external DB URLs. */
@EnabledIfEnvironmentVariable(named="EIM_TEST_STAGING_DB",matches="eim_staging_verification_[0-9]+")
class StagingFixtureIntegrationTest {
    @Test fun `fixed staging draft bootstraps once and never revives a revoked release`() {
        val database=System.getenv("EIM_TEST_STAGING_DB")
        HikariDataSource().apply{
            jdbcUrl="jdbc:postgresql://127.0.0.1:55432/$database"
            username="eim_test"
            password=System.getenv("EIM_LEARNER_DB_PASSWORD")
            maximumPoolSize=2
        }.use { ds ->
            Flyway.configure().dataSource(ds).locations("classpath:db/migration").cleanDisabled(true).load().migrate()
            val jdbc=JdbcTemplate(ds)
            val tx=TransactionTemplate(JdbcTransactionManager(ds))
            assertEquals(0L,jdbc.queryForObject("SELECT count(*) FROM content_release",Long::class.java))
            val policy=StagingPolicy(MockEnvironment().apply{setActiveProfiles("staging")})
            val file=Path.of("generated/staging-release.json").toAbsolutePath().toString()
            fun restart()=ReleaseStore(jdbc,tx,file,StagingPolicy.MANIFEST,policy)
            val store=restart()
            assertEquals("development-preview" to 1L,store.status())
            assertEquals(20,store.withActive{it.notes.size})
            assertEquals(26,store.withActive{it.cards.size})
            assertEquals(6,store.withActive{it.companions.size})
            assertEquals(0L,jdbc.queryForObject("SELECT count(*) FROM learner_account WHERE active",Long::class.java))
            assertEquals(0L,jdbc.queryForObject("SELECT count(*) FROM content_operator_grant",Long::class.java))
            assertEquals("development-preview" to 1L,restart().status())
            assertEquals(1L,jdbc.queryForObject("SELECT count(*) FROM content_publication_audit",Long::class.java))
            jdbc.update("UPDATE content_release SET revoked_at=now()")
            assertThrows(IllegalArgumentException::class.java){restart()}
        }
    }
}
