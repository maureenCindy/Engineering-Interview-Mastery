package com.zaratech.eim.billing

import com.zaratech.eim.content.parse
import com.zaratech.eim.content.strictJson
import java.net.URI
import java.net.http.HttpClient
import java.net.http.HttpRequest
import java.net.http.HttpResponse
import java.time.Duration
import tools.jackson.databind.JsonNode

/**
 * Test-only transport boundary. NOT registered as a Spring bean or wired to
 * entitlement writes: real transaction/subscription/invoice correlation must be
 * validated against a merchant's actual Paystack test-mode responses first.
 * Never return raw provider responses from a controller or log them.
 */
internal class PaystackTestTransport(private val secret:String,
    private val client:HttpClient=HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(5))
        .followRedirects(HttpClient.Redirect.NEVER).build()) {
    init { require(secret.matches(Regex("sk_test_[A-Za-z0-9_-]{12,200}"))) {"Only a Paystack test secret key is accepted."} }
    private val base="https://api.paystack.co"
    private fun ref(v:String):String {
        require(v.matches(Regex("[A-Za-z0-9.=_-]{1,120}")))
        return v
    }
    private fun call(path:String,payload:Map<String,Any>?=null):JsonNode {
        val request=HttpRequest.newBuilder(URI.create(base+path)).timeout(Duration.ofSeconds(10))
            .header("Authorization","Bearer "+secret).header("Accept","application/json")
            .apply { if(payload!=null)header("Content-Type","application/json").POST(HttpRequest.BodyPublishers.ofString(strictJson.writeValueAsString(payload))) else GET() }
            .build()
        val response=try { client.send(request,HttpResponse.BodyHandlers.ofInputStream()) }
            catch(e:InterruptedException){Thread.currentThread().interrupt();throw IllegalStateException("Paystack test request interrupted")}
            catch(_:Exception){throw IllegalStateException("Paystack test request unavailable")}
        val bytes=response.body().use { it.readNBytes(1_048_577) }
        check(response.statusCode() in 200..299 && bytes.size<=1_048_576) {"Paystack test response unavailable"}
        val root=try { parse(bytes.toString(Charsets.UTF_8)) }catch(_:Exception){throw IllegalStateException("Invalid Paystack test response")}
        check(root.get("status")?.isBoolean==true && root.get("status").asBoolean()) {"Paystack test operation unconfirmed"}
        return root.get("data") ?: root
    }
    fun initialize(reference:String,email:String,offer:TestOffer,callback:String):URI {
        require(offer.amountMinor>0 && offer.currency=="ZAR" && offer.interval=="monthly" && offer.plan.startsWith("PLN_"))
        require(callback in setOf("http://127.0.0.1:4173/","http://127.0.0.1:5173/"))
        require(email.length<=254 && email.contains('@'))
        val data=call("/transaction/initialize",mapOf("reference" to ref(reference),"email" to email,
            "amount" to offer.amountMinor,"currency" to offer.currency,"plan" to ref(offer.plan),"callback_url" to callback))
        check(data.get("reference")?.asText()==reference) {"Unexpected Paystack test reference"}
        return approvedUrl(data.get("authorization_url").asText(),false)
    }
    fun verifyTransaction(reference:String):JsonNode=call("/transaction/verify/"+ref(reference)).also {
        check(it.get("domain")?.asText()=="test" && it.get("reference")?.asText()==reference) {"Unexpected Paystack test transaction"}
    }
    fun fetchSubscription(code:String):JsonNode=call("/subscription/"+ref(code)).also {
        check(it.get("domain")?.asText()=="test" && it.get("subscription_code")?.asText()==code) {"Unexpected Paystack test subscription"}
    }
    fun managementLink(code:String):URI {
        fetchSubscription(code)
        return approvedUrl(call("/subscription/"+ref(code)+"/manage/link").get("link").asText(),true)
    }
    fun cancel(code:String) {
        val subscription=fetchSubscription(code)
        val token=subscription.get("email_token")?.asText()?.takeIf { it.isNotBlank() && it.length<=200 }
            ?:error("Missing test cancellation token")
        call("/subscription/disable",mapOf("code" to ref(code),"token" to token))
    }
    companion object {
        internal fun approvedUrl(value:String,management:Boolean):URI {
            val u=URI.create(value)
            require(u.scheme=="https" && u.userInfo==null && u.port==-1 && u.fragment==null &&
                if(management) u.host=="paystack.com"&&u.path.startsWith("/manage/subscriptions/") else u.host=="checkout.paystack.com"&&u.path.length>1) {
                "Unapproved Paystack redirect"
            }
            return u
        }
    }
}
