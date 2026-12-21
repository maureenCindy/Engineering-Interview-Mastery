package com.zaratech.eim.account

import jakarta.servlet.http.HttpServletRequest
import jakarta.servlet.http.HttpServletResponse
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty
import org.springframework.http.CacheControl
import org.springframework.http.HttpStatus
import org.springframework.http.ResponseEntity
import org.springframework.security.core.annotation.AuthenticationPrincipal
import org.springframework.security.core.context.SecurityContextHolder
import org.springframework.security.oauth2.core.oidc.user.OidcUser
import org.springframework.web.bind.annotation.*
import org.springframework.web.server.ResponseStatusException
import java.time.Clock

@RestController
@RequestMapping("/api/v1/me")
@ConditionalOnProperty(name=["eim.learner.enabled"],havingValue="true")
class AccountController(private val rights:AccountRights,private val clock:Clock) {
    private fun recent(p:OidcUser) {
        if(!AuthenticationAge.recent(p,clock.instant()))throw ResponseStatusException(HttpStatus.FORBIDDEN)
    }
    @GetMapping("/rights")
    fun status(@AuthenticationPrincipal p:OidcUser)=ResponseEntity.ok().cacheControl(CacheControl.noStore()).body(
        mapOf("recentAuthentication" to AuthenticationAge.recent(p,clock.instant()),"environment" to "development"))
    @GetMapping("/export")
    fun export(@AuthenticationPrincipal p:OidcUser,response:HttpServletResponse) {
        recent(p)
        rights.export(p,response)
    }
    data class Confirmation(val confirmation:String)
    @DeleteMapping
    fun close(@AuthenticationPrincipal p:OidcUser,@RequestBody body:Confirmation,request:HttpServletRequest):ResponseEntity<Any> {
        recent(p)
        if(body.confirmation!="CLOSE MY ACCOUNT")throw ResponseStatusException(HttpStatus.UNPROCESSABLE_ENTITY)
        rights.close(p)
        request.getSession(false)?.invalidate()
        SecurityContextHolder.clearContext()
        return ResponseEntity.ok().cacheControl(CacheControl.noStore()).body(mapOf("status" to "CLOSED","testRenewalsStopped" to true))
    }
}
