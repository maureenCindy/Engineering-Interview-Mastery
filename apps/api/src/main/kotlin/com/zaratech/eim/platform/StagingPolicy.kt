package com.zaratech.eim.platform

import org.springframework.core.env.Environment
import org.springframework.security.oauth2.core.oidc.user.OidcUser
import org.springframework.stereotype.Component
import java.net.URI

/** Owner-only synthetic evaluation, never a production profile. */
@Component
class StagingPolicy(private val env:Environment) {
    val enabled=env.activeProfiles.toSet()==setOf("staging")
    private val issuer=env.getProperty("eim.learner.oidc-issuer","")
    private val invited=subjects(env.getProperty("eim.staging.subjects",""))
    fun permits(p:OidcUser):Boolean=!enabled ||
        (p.idToken.issuer?.toString()==issuer && p.subject in invited)

    companion object {
        const val MANIFEST="4dce26340004b20d90c305a2ba43835f2c822ccecc9ed1b61b5c1eb8ec5aad3d"
        const val BUNDLE="/opt/eim/staging-release.json"
        fun browserOrigin(value:String)=value.matches(Regex("https://[a-z0-9][a-z0-9-]{0,61}\\.onrender\\.com"))
        fun authIssuer(value:String)=value.matches(Regex("https://[a-z0-9][a-z0-9-]{0,62}(\\.[a-z0-9-]{1,20})?\\.auth0\\.com/"))
        fun databaseUrl(value:String):Boolean {
            if(!value.startsWith("jdbc:"))return false
            val uri=runCatching { URI(value.removePrefix("jdbc:")) }.getOrNull()?:return false
            return uri.scheme=="postgresql" && uri.host?.endsWith(".neon.tech")==true &&
                !uri.host.contains("-pooler") && uri.userInfo==null && uri.fragment==null &&
                uri.port in setOf(-1,5432) && uri.path.matches(Regex("/[A-Za-z0-9_-]{1,63}")) &&
                uri.rawQuery=="sslmode=verify-full"
        }
        fun subjects(value:String):Set<String> {
            if(value.isBlank())return emptySet()
            val all=value.split(',').map(String::trim)
            require(all.size in 1..10 && all.distinct().size==all.size &&
                all.all { it.matches(Regex("auth0\\|[A-Za-z0-9_-]{1,128}")) }) {
                "Use 1–10 distinct pre-created Auth0 database subjects."
            }
            return all.toSet()
        }
        fun validate(env:Environment) {
            fun get(k:String)=env.getProperty(k,"")
            require(get("eim.staging.enabled")=="true") {"Staging needs explicit owner-only evaluation opt-in."}
            require(get("eim.learner.enabled")=="true" && get("eim.billing.mode")=="disabled") {"Staging requires authenticated learner mode and disabled billing."}
            require(get("server.address")=="0.0.0.0" && get("server.servlet.session.cookie.secure")=="true" &&
                get("server.servlet.session.cookie.http-only")=="true" && get("server.servlet.session.cookie.same-site")=="lax" &&
                get("server.servlet.session.cookie.name")=="__Host-eim-session" && get("server.servlet.session.cookie.path")=="/" &&
                get("server.servlet.session.cookie.domain").isBlank()) {"Staging requires secure host-scoped session cookies."}
            require(get("server.forward-headers-strategy")=="none") {"Staging does not trust client forwarded headers."}
            require(browserOrigin(get("eim.learner.browser-origin")) && authIssuer(get("eim.learner.oidc-issuer"))) {"Use the exact HTTPS Render origin and Auth0 tenant issuer."}
            require(databaseUrl(get("eim.learner.jdbc-url")) && get("eim.learner.db-user").isNotBlank() &&
                get("eim.learner.db-password").isNotBlank()) {"Dedicated Neon direct DB with verify-full TLS and runtime credentials required."}
            require(get("eim.learner.oidc-client-id").isNotBlank() && get("eim.learner.oidc-client-secret").length>=32 &&
                subjects(get("eim.staging.subjects")).isNotEmpty()) {"Confidential Auth0 client and invited identities required."}
            require(get("eim.preview.fixture").isBlank() && get("eim.content.bundles")==BUNDLE &&
                get("eim.content.trusted-manifests")==MANIFEST) {"Only the exact frozen staging draft package is permitted."}
            require(get("eim.billing.webhook-secret").isBlank() && get("eim.billing.webhook-key-id").isBlank()) {"No payment keys in staging."}
        }
    }
}
