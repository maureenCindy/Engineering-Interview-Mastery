package com.zaratech.eim.account

import jakarta.servlet.FilterChain
import jakarta.servlet.ReadListener
import jakarta.servlet.ServletInputStream
import jakarta.servlet.http.HttpServletRequest
import jakarta.servlet.http.HttpServletRequestWrapper
import jakarta.servlet.http.HttpServletResponse
import org.springframework.jdbc.core.JdbcTemplate
import org.springframework.security.core.context.SecurityContextHolder
import org.springframework.security.oauth2.core.oidc.user.OidcUser
import org.springframework.web.filter.OncePerRequestFilter
import java.io.ByteArrayInputStream
import java.time.Clock
import java.nio.charset.StandardCharsets

/** Bounded single-process local throttle, not a distributed production limiter. */
internal class LocalThrottle(private val capacity:Int=4096,private val limit:Int=600) {
    private var window=Long.MIN_VALUE
    private val counts=HashMap<String,Int>()
    @Synchronized fun allow(key:String,minute:Long):Boolean {
        if(minute>window){counts.clear();window=minute}
        val old=counts[key]?:0
        if(old>=limit || (old==0 && counts.size>=capacity))return false
        counts[key]=old+1
        return true
    }
}

internal class LocalSecurityFilter(private val jdbc:JdbcTemplate,private val clock:Clock,private val staging:com.zaratech.eim.platform.StagingPolicy):OncePerRequestFilter() {
    private val throttle=LocalThrottle()
    override fun doFilterInternal(request:HttpServletRequest,response:HttpServletResponse,chain:FilterChain) {
        if(!request.requestURI.startsWith("/api/")) {chain.doFilter(request,response);return}
        response.setHeader("Cache-Control","no-store")
        val principal=SecurityContextHolder.getContext().authentication?.principal as? OidcUser
        val now=clock.instant()
        // Public bootstrap and CSRF endpoints reveal no private data; keep them
        // available so the browser can render the sign-in screen after closure.
        if(principal!=null && request.requestURI !in setOf("/api/v1/system","/api/v1/csrf")) {
            if(!staging.permits(principal)){
                runCatching { request.getSession(false)?.invalidate() }
                SecurityContextHolder.clearContext()
                response.status=403
                return
            }
            val closed=AccountIdentity.from(principal).closed(jdbc)
            if(!AuthenticationAge.session(principal,now)||closed) {
                runCatching { request.getSession(false)?.invalidate() }
                SecurityContextHolder.clearContext()
                response.status=if(closed)410 else 401
                return
            }
        }
        val key=principal?.let { AccountIdentity.from(it).marker }?:"anonymous"
        if(!throttle.allow(key,now.epochSecond/60)) {
            response.status=429
            response.setHeader("Retry-After",(60-now.epochSecond%60).toString())
            return
        }
        if(request.method !in setOf("POST","PUT","PATCH","DELETE")) {chain.doFilter(request,response);return}
        val max=if(request.requestURI=="/api/v1/billing/webhooks/paystack")65536 else 131072
        if(request.contentLengthLong>max) {response.status=413;return}
        // Read at most limit+1 even with chunked/no Content-Length. Preserve
        // bytes verbatim for signature validation; no request payload logging.
        val raw=request.inputStream.readNBytes(max+1)
        if(raw.size>max){response.status=413;return}
        chain.doFilter(object:HttpServletRequestWrapper(request) {
            override fun getContentLength()=raw.size
            override fun getContentLengthLong()=raw.size.toLong()
            override fun getInputStream():ServletInputStream {
                val bytes=ByteArrayInputStream(raw)
                return object:ServletInputStream() {
                    override fun read()=bytes.read()
                    override fun read(b:ByteArray,off:Int,len:Int)=bytes.read(b,off,len)
                    override fun isFinished()=bytes.available()==0
                    override fun isReady()=true
                    override fun setReadListener(listener:ReadListener?)=throw UnsupportedOperationException("Synchronous request only")
                }
            }
            override fun getReader()=inputStream.bufferedReader(StandardCharsets.UTF_8)
        },response)
    }
}
