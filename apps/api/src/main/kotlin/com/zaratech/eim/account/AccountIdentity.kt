package com.zaratech.eim.account

import org.springframework.http.HttpStatus
import org.springframework.jdbc.core.JdbcTemplate
import org.springframework.jdbc.core.RowMapper
import org.springframework.security.oauth2.core.oidc.user.OidcUser
import org.springframework.web.server.ResponseStatusException
import java.security.MessageDigest
import java.time.Instant
import java.time.Duration
import java.util.HexFormat

internal data class AccountIdentity(val issuer:String,val subject:String) {
    // Length framing avoids ambiguity; the OIDC subject is not treated as email.
    val marker:String get()=HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256")
        .digest("${issuer.length}:$issuer${subject.length}:$subject".toByteArray(Charsets.UTF_8)))
    fun lock(jdbc:JdbcTemplate) {
        jdbc.query("SELECT pg_advisory_xact_lock(hashtextextended(?,0))",RowMapper { _,_->true },marker)
    }
    fun closed(jdbc:JdbcTemplate):Boolean=jdbc.queryForObject(
        "SELECT EXISTS(SELECT 1 FROM learner_account WHERE issuer='urn:eim:closed' AND subject=? AND closed_at IS NOT NULL)",
        Boolean::class.java,marker)==true
    companion object {
        fun from(p:OidcUser):AccountIdentity {
            val issuer=p.idToken.issuer?.toString()
            val subject=p.subject
            if(issuer.isNullOrBlank()||issuer.length>1000||subject.isNullOrBlank()||subject.length>1000)
                throw ResponseStatusException(HttpStatus.FORBIDDEN)
            return AccountIdentity(issuer,subject)
        }
    }
}

internal object AuthenticationAge {
    fun acceptable(authenticatedAt:Instant?, now:Instant, max:Duration):Boolean =
        authenticatedAt!=null && !authenticatedAt.isAfter(now.plusSeconds(30)) &&
            authenticatedAt.isAfter(now.minus(max))
    fun recent(p:OidcUser,now:Instant)=acceptable(p.idToken.authenticatedAt,now,Duration.ofMinutes(5))
    fun session(p:OidcUser,now:Instant)=acceptable(p.idToken.authenticatedAt,now,Duration.ofHours(12))
}
