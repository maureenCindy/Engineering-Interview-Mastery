package com.zaratech.eim.billing

import java.nio.charset.StandardCharsets.UTF_8
import java.security.MessageDigest
import java.time.Instant
import java.util.HexFormat
import javax.crypto.Mac
import javax.crypto.spec.SecretKeySpec

/** Current Paystack-Signature contract; no legacy fallback or parsed-body signing. */
object PaystackSignature {
    private val hex=Regex("[0-9a-f]{128}")
    private val keyId=Regex("whk_[A-Za-z0-9_-]{1,80}")
    fun verify(body:ByteArray,header:String?,keys:Map<String,String>,now:Instant):Boolean {
        if(header==null || header.length>8192 || body.size>65536)return false
        val fields=header.split(',').map { it.trim() }
        val timestamps=fields.filter { it.startsWith("t=") }
        if(timestamps.size!=1)return false
        val t=timestamps.single().removePrefix("t=")
        if(!t.matches(Regex("[0-9]{1,16}")))return false
        val epoch=t.toLongOrNull()?:return false
        if(epoch<now.epochSecond-300 || epoch>now.epochSecond+300)return false
        val entries=fields.filter { it.startsWith("v1=") }.map { it.removePrefix("v1=").split(':',limit=2) }
        var match=false
        for(entry in entries) {
            if(entry.size!=2 || !keyId.matches(entry[0]) || !hex.matches(entry[1]))continue
            val secret=keys[entry[0]]?:continue
            val mac=Mac.getInstance("HmacSHA512")
            mac.init(SecretKeySpec(secret.toByteArray(UTF_8),"HmacSHA512"))
            mac.update((t+".").toByteArray(UTF_8))
            match=MessageDigest.isEqual(mac.doFinal(body),HexFormat.of().parseHex(entry[1])) || match
        }
        return match
    }
}
