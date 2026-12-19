package com.zaratech.eim.platform

import com.zaratech.eim.preview.DevelopmentFixture
import org.springframework.http.CacheControl
import org.springframework.http.ResponseEntity
import org.springframework.web.bind.annotation.GetMapping
import org.springframework.web.bind.annotation.RestController

data class SystemStatus(
    val status: String = "available",
    val environment: String = "development",
    val curriculum: String = "not-loaded",
    val payments: String = "disabled",
    val authentication: String = "not-configured"
)

/** No learner identity, curriculum text, or internal infrastructure details. */
@RestController
class SystemStatusController(private val fixture: DevelopmentFixture) {
    @GetMapping("/api/v1/system")
    fun status(): ResponseEntity<SystemStatus> =
        ResponseEntity.ok().cacheControl(CacheControl.noStore()).body(SystemStatus(curriculum = if (fixture.available) "development-preview" else "not-loaded"))
}
