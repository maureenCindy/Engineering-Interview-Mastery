package com.zaratech.eim.platform

import com.zaratech.eim.content.ContentAccess
import org.springframework.beans.factory.annotation.Value
import org.springframework.http.CacheControl
import org.springframework.http.ResponseEntity
import org.springframework.web.bind.annotation.GetMapping
import org.springframework.web.bind.annotation.RestController

data class SystemStatus(
    val status: String = "available",
    val environment: String = "development",
    val curriculum: String = "not-loaded",
    val payments: String = "disabled",
    val authentication: String = "not-configured",
    val publicationVersion: Long? = null
)

/** No learner identity, curriculum text, or internal infrastructure details. */
@RestController
class SystemStatusController(private val content: ContentAccess, @Value("\${eim.learner.enabled:false}") private val learnerEnabled: Boolean, @Value("\${eim.billing.mode:disabled}") private val billingMode:String,private val staging:StagingPolicy) {
    @GetMapping("/api/v1/system")
    fun status(): ResponseEntity<SystemStatus> {
        val (curriculum,version)=content.status()
        return ResponseEntity.ok().cacheControl(CacheControl.noStore()).body(SystemStatus(environment=if(staging.enabled)"staging" else "development",curriculum = curriculum, payments=if(billingMode=="simulator") "simulator" else "disabled", publicationVersion=version, authentication = if (learnerEnabled) "oidc" else "not-configured"))
    }
}
