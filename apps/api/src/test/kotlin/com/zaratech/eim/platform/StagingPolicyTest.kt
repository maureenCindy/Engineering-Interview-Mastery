package com.zaratech.eim.platform

import org.junit.jupiter.api.Assertions.*
import org.junit.jupiter.api.Test
import org.springframework.mock.env.MockEnvironment
import org.springframework.security.oauth2.core.oidc.OidcIdToken
import org.springframework.security.oauth2.core.oidc.user.DefaultOidcUser
import org.springframework.security.core.authority.SimpleGrantedAuthority
import java.time.Instant

class StagingPolicyTest {
    private val origin="https://eim-staging.onrender.com"
    private val issuer="https://synthetic.eu.auth0.com/"
    private val db="jdbc:postgresql://ep-synthetic.eu-central-1.aws.neon.tech/eim_staging?sslmode=verify-full"
    private fun settings()=MockEnvironment().apply{
        setActiveProfiles("staging")
        mapOf(
            "eim.staging.enabled" to "true","eim.learner.enabled" to "true","eim.billing.mode" to "disabled",
            "server.address" to "0.0.0.0","server.servlet.session.cookie.secure" to "true",
            "server.servlet.session.cookie.http-only" to "true","server.servlet.session.cookie.same-site" to "lax",
            "server.servlet.session.cookie.name" to "__Host-eim-session","server.servlet.session.cookie.path" to "/",
            "server.forward-headers-strategy" to "none","eim.learner.browser-origin" to origin,
            "eim.learner.oidc-issuer" to issuer,"eim.learner.jdbc-url" to db,"eim.learner.db-user" to "synthetic",
            "eim.learner.db-password" to "test-only","eim.learner.oidc-client-id" to "test-only",
            "eim.learner.oidc-client-secret" to "x".repeat(40),"eim.staging.subjects" to "auth0|syntheticA,auth0|syntheticB",
            "eim.content.bundles" to StagingPolicy.BUNDLE,"eim.content.trusted-manifests" to StagingPolicy.MANIFEST
        ).forEach{(k,v)->setProperty(k,v)}
    }
    @Test fun `staging needs explicit secure configuration and cannot enable simulator`() {
        assertDoesNotThrow { StagingPolicy.validate(settings()) }
        for((k,v) in mapOf(
            "eim.staging.enabled" to "false","eim.learner.enabled" to "false","eim.billing.mode" to "simulator",
            "server.servlet.session.cookie.secure" to "false","server.servlet.session.cookie.domain" to "onrender.com",
            "server.servlet.session.cookie.same-site" to "none","server.forward-headers-strategy" to "framework",
            "eim.learner.browser-origin" to "http://eim-staging.onrender.com","eim.learner.oidc-issuer" to "https://evil.example/",
            "eim.learner.jdbc-url" to db.replace("verify-full","require"),"eim.learner.oidc-client-secret" to "",
            "eim.staging.subjects" to "", "eim.preview.fixture" to "/tmp/fixture.json",
            "eim.content.trusted-manifests" to "x".repeat(64),"eim.billing.webhook-secret" to "test"
        ))assertThrows(IllegalArgumentException::class.java, { StagingPolicy.validate(settings().withProperty(k,v)) },k)
    }
    @Test fun `exact origin issuer and database connection constraints`() {
        assertTrue(StagingPolicy.browserOrigin(origin));assertTrue(StagingPolicy.authIssuer(issuer));assertTrue(StagingPolicy.databaseUrl(db))
        for(v in listOf("$origin/","$origin.evil.example","$origin:443","http://eim-staging.onrender.com"))assertFalse(StagingPolicy.browserOrigin(v))
        for(v in listOf(issuer.dropLast(1),"https://synthetic.auth0.com.evil.example/","https://synthetic.auth0.com/path"))assertFalse(StagingPolicy.authIssuer(v))
        for(v in listOf(db.replace(".neon.tech",".example.com"),db.replace("verify-full","require"),
            db.replace("ep-synthetic","ep-synthetic-pooler"),db+"&sslfactory=bad",db.replace("ep-synthetic","user:pass@ep-synthetic")))assertFalse(StagingPolicy.databaseUrl(v))
    }
    @Test fun `authorization binds exact issuer and subject not email`() {
        val policy=StagingPolicy(settings())
        val now=Instant.now()
        fun principal(sub:String,iss:String)=DefaultOidcUser(listOf(SimpleGrantedAuthority("ROLE_USER")),
            OidcIdToken("synthetic",now,now.plusSeconds(300),mapOf("sub" to sub,"iss" to iss,"email" to "synthetic@example.invalid")))
        assertTrue(policy.permits(principal("auth0|syntheticA",issuer)))
        assertFalse(policy.permits(principal("auth0|other",issuer)))
        assertFalse(policy.permits(principal("auth0|syntheticA","https://other.eu.auth0.com/")))
        assertThrows(IllegalArgumentException::class.java){StagingPolicy.subjects("auth0|same,auth0|same")}
    }
}
