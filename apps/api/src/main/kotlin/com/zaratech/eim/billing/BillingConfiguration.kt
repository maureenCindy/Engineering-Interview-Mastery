package com.zaratech.eim.billing

import org.springframework.beans.factory.annotation.Value
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty
import org.springframework.stereotype.Component

@Component
@ConditionalOnProperty(name=["eim.learner.enabled"],havingValue="true")
class BillingConfiguration(
    @Value("\${eim.billing.mode:disabled}") val mode:String,
    @Value("\${eim.billing.webhook-key-id:}") val keyId:String,
    @Value("\${eim.billing.webhook-secret:}") val signingSecret:String
) {
    init {
        // Paystack transport exists separately; actual provider entitlement mapping
        // must pass sandbox acceptance before it can become an application mode.
        require(mode in setOf("disabled","simulator")) {"Only disabled or isolated simulator billing is enabled; Paystack activation requires sandbox verification."}
        if(mode=="simulator")require(keyId.matches(Regex("whk_[A-Za-z0-9_-]{1,80}")) &&
            signingSecret.startsWith("whsec_") && signingSecret.length>=32) {"Local simulator requires a separate injected test signing secret."}
    }
    val enabled get()=mode=="simulator"
    val offer=TestOffer()
}
