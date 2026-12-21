package com.zaratech.eim.platform

import com.zaratech.eim.billing.*
import org.junit.jupiter.api.Assertions.*
import org.junit.jupiter.api.Test
import java.time.OffsetDateTime
import java.nio.charset.StandardCharsets.UTF_8
import javax.crypto.Mac
import javax.crypto.spec.SecretKeySpec
import java.util.HexFormat

class BillingPolicyTest {
    private val start=OffsetDateTime.parse("2026-01-31T12:00:00Z")
    private val end=start.plusMonths(1)
    private val initial=PaidPeriod("one",start,end,10000,"ZAR")
    private val next=PaidPeriod("two",end,end.plusMonths(1),10000,"ZAR")
    @Test fun `verified intervals exclude expiry and never bridge unpaid gaps`() {
        assertEquals(OffsetDateTime.parse("2026-02-28T12:00:00Z"),end)
        assertTrue(access("ACTIVE",listOf(initial),start).allowed)
        assertFalse(access("ACTIVE",listOf(initial),end).allowed)
        assertEquals(next.until,access("ACTIVE",listOf(next,initial,initial),start).until)
        assertFalse(access("ACTIVE",listOf(initial,next.copy(from=end.plusDays(1))),end).allowed)
        assertFalse(access("ACTIVE",listOf(next),start).allowed)
    }
    @Test fun `payment failure and non-renewal preserve only paid time while reversal denies`() {
        for(state in listOf("PAST_DUE","NON_RENEWING","ENDED")) {
            assertTrue(access(state,listOf(initial),start).allowed)
            assertFalse(access(state,listOf(initial),end).allowed)
        }
        for(state in listOf("PENDING","FAILED","REVOKED"))assertFalse(access(state,listOf(initial),start).allowed)
        assertFalse(access("ACTIVE",listOf(initial.copy(revoked=true)),start).allowed)
    }
    @Test fun `new webhook raw bytes timestamp rotation and no invalid fallback`() {
        val body="""{"event":"charge.success"}""".toByteArray(UTF_8)
        val secret="whsec_synthetic_test_signing_material"
        val time=start.toInstant()
        fun sign(t:Long,bytes:ByteArray):String {
            val m=Mac.getInstance("HmacSHA512");m.init(SecretKeySpec(secret.toByteArray(UTF_8),"HmacSHA512"))
            m.update(("$t.").toByteArray(UTF_8));return HexFormat.of().formatHex(m.doFinal(bytes))
        }
        val t=time.epochSecond
        val signature=sign(t,body)
        val good="t=$t,v1=whk_bad:"+"0".repeat(128)+",v1=whk_test:$signature"
        val keys=mapOf("whk_test" to secret)
        assertTrue(PaystackSignature.verify(body,good,keys,time))
        assertFalse(PaystackSignature.verify(body+" ".toByteArray(),good,keys,time))
        assertFalse(PaystackSignature.verify(body,good,keys,time.plusSeconds(301)))
        assertFalse(PaystackSignature.verify(body,good+",t=$t",keys,time))
        assertFalse(PaystackSignature.verify(body,null,keys,time))
        assertFalse(PaystackSignature.verify(body,good,emptyMap(),time))
    }
    @Test fun `transport rejects live keys and unapproved redirects`() {
        assertThrows(IllegalArgumentException::class.java){PaystackTestTransport("sk_live_not_a_real_key")}
        assertEquals("checkout.paystack.com",PaystackTestTransport.approvedUrl("https://checkout.paystack.com/test-reference",false).host)
        assertEquals("paystack.com",PaystackTestTransport.approvedUrl("https://paystack.com/manage/subscriptions/test",true).host)
        for(url in listOf("http://checkout.paystack.com/test","https://checkout.paystack.com.evil.test/test",
            "https://checkout.paystack.com@evil.test/test","https://checkout.paystack.com:8443/test"))
            assertThrows(IllegalArgumentException::class.java){PaystackTestTransport.approvedUrl(url,false)}
    }
}
