package com.zaratech.eim.platform

import java.net.URI
import java.net.http.HttpClient
import java.net.http.HttpRequest
import java.net.http.HttpResponse
import org.junit.jupiter.api.Assertions.*
import org.junit.jupiter.api.Test
import org.springframework.boot.test.context.SpringBootTest
import org.springframework.boot.test.web.server.LocalServerPort
import org.springframework.test.context.ActiveProfiles
import tools.jackson.databind.ObjectMapper

@ActiveProfiles("test")
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
class FoundationHttpTest(@LocalServerPort private val port: Int) {
    private val client = HttpClient.newHttpClient()

    private fun get(path: String): HttpResponse<String> =
        client.send(
            HttpRequest.newBuilder(URI("http://127.0.0.1:$port$path")).GET().build(),
            HttpResponse.BodyHandlers.ofString()
        )

    @Test
    fun `status reflects actual intentionally limited scaffold`() {
        val response = get("/api/v1/system")
        assertEquals(200, response.statusCode())
        assertTrue(response.headers().firstValue("Cache-Control").orElse("").contains("no-store"))
        val body = ObjectMapper().readTree(response.body())
        assertEquals("available", body.get("status").asText())
        assertEquals("not-loaded", body.get("curriculum").asText())
        assertEquals("not-configured", body.get("authentication").asText())
        assertEquals("disabled", body.get("payments").asText())
    }

    @Test
    fun `health is minimal and no learner content route exists`() {
        val health = get("/actuator/health")
        assertEquals(200, health.statusCode())
        val body = ObjectMapper().readTree(health.body())
        assertEquals("UP", body.get("status").asText())
        assertFalse(body.has("components"))
        assertEquals(404, get("/api/v1/catalogue").statusCode())
        assertEquals(404, get("/actuator/env").statusCode())
    }
}
