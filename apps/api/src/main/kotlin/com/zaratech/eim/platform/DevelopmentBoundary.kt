package com.zaratech.eim.platform

import org.springframework.context.ApplicationContextInitializer
import org.springframework.context.ConfigurableApplicationContext

/**
 * P01.1 has no authenticated learner services. Until secure profiles are
 * implemented, start only with exactly the local or automated-test profile.
 */
class DevelopmentBoundary : ApplicationContextInitializer<ConfigurableApplicationContext> {
    override fun initialize(context: ConfigurableApplicationContext) {
        validate(context.environment.activeProfiles.toSet())
        require(context.environment.getProperty("eim.billing.mode","disabled")=="disabled" ||
            context.environment.getProperty("eim.learner.enabled","false")=="true") {
            "Billing simulation requires authenticated learner mode."
        }
        require(context.environment.getProperty("server.address") == "127.0.0.1") {
            "Development API must bind to loopback."
        }
    }

    companion object {
        fun validate(profiles: Set<String>) {
            require(profiles == setOf("local") || profiles == setOf("test")) {
                "The foundation API requires exactly the local or test profile. Production startup is disabled."
            }
        }
    }
}
