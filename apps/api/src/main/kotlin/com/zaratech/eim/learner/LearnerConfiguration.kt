package com.zaratech.eim.learner

import com.zaxxer.hikari.HikariConfig
import com.zaratech.eim.account.LocalSecurityFilter
import org.springframework.security.oauth2.client.web.DefaultOAuth2AuthorizationRequestResolver
import org.springframework.security.oauth2.client.web.OAuth2AuthorizationRequestCustomizers
import org.springframework.security.web.context.SecurityContextHolderFilter
import org.springframework.security.web.header.writers.ReferrerPolicyHeaderWriter
import com.zaxxer.hikari.HikariDataSource
import org.flywaydb.core.Flyway
import org.springframework.beans.factory.annotation.Value
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty
import org.springframework.context.annotation.Bean
import org.springframework.context.annotation.Configuration
import org.springframework.jdbc.core.JdbcTemplate
import org.springframework.jdbc.support.JdbcTransactionManager
import org.springframework.security.config.annotation.web.builders.HttpSecurity
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity
import org.springframework.security.oauth2.client.registration.ClientRegistrationRepository
import org.springframework.security.oauth2.client.registration.ClientRegistrations
import org.springframework.security.oauth2.client.registration.InMemoryClientRegistrationRepository
import org.springframework.security.oauth2.core.AuthorizationGrantType
import org.springframework.security.oauth2.core.ClientAuthenticationMethod
import org.springframework.security.web.SecurityFilterChain
import org.springframework.security.web.authentication.HttpStatusEntryPoint
import org.springframework.security.web.authentication.logout.HttpStatusReturningLogoutSuccessHandler
import org.springframework.http.HttpStatus
import org.springframework.transaction.support.TransactionTemplate
import java.net.URI
import java.time.Clock

@Configuration
@EnableWebSecurity
class DevelopmentSecurity {
    @Bean
    @ConditionalOnProperty(name = ["eim.learner.enabled"], havingValue = "false", matchIfMissing = true)
    fun anonymousPreview(http: HttpSecurity): SecurityFilterChain {
        // Legacy isolated, non-persistent preview; its mutation controller checks origin.
        return http.csrf { it.disable() }
            .authorizeHttpRequests { it.anyRequest().permitAll() }.build()
    }
}

@Configuration
@ConditionalOnProperty(name = ["eim.learner.enabled"], havingValue = "true")
class LearnerConfiguration {
    @Bean(destroyMethod = "close")
    fun learnerDataSource(
        @Value("\${eim.learner.jdbc-url}") url: String,
        @Value("\${eim.learner.db-user}") username: String,
        @Value("\${eim.learner.db-password}") password: String
    ): HikariDataSource {
        require(url.startsWith("jdbc:postgresql://127.0.0.1:")) { "Only loopback PostgreSQL accepted for development." }
        require(username.isNotBlank() && password.isNotBlank()) { "Synthetic DB credentials required." }
        return HikariDataSource(HikariConfig().apply {
            jdbcUrl = url
            this.username = username
            this.password = password
            maximumPoolSize = 5
            connectionTimeout = 5_000
            poolName = "learner-preview"
        })
    }

    @Bean(initMethod = "migrate")
    fun learnerMigrations(dataSource: HikariDataSource): Flyway =
        Flyway.configure().dataSource(dataSource).locations("classpath:db/migration").cleanDisabled(true).load()

    @Bean fun learnerJdbc(dataSource: HikariDataSource, migrations: Flyway) = JdbcTemplate(dataSource)
    @Bean fun learnerTransactions(dataSource: HikariDataSource) = TransactionTemplate(JdbcTransactionManager(dataSource))
    @Bean fun learnerClock(): Clock = Clock.systemUTC()

    @Bean
    fun clients(
        @Value("\${eim.learner.oidc-issuer}") issuer: String,
        @Value("\${eim.learner.oidc-client-id}") clientId: String,
        @Value("\${eim.learner.browser-origin:http://127.0.0.1:5173}") origin: String
    ): ClientRegistrationRepository {
        require(URI(issuer).let { it.scheme == "http" && it.host == "127.0.0.1" && it.userInfo == null && it.query == null && it.fragment == null }) {
            "Only a loopback OIDC test issuer is allowed."
        }
        require(origin in setOf("http://127.0.0.1:5173","http://127.0.0.1:4173")) { "Unexpected browser origin." }
        val registration = ClientRegistrations.fromIssuerLocation(issuer).registrationId("learning")
            .clientId(clientId).clientAuthenticationMethod(ClientAuthenticationMethod.NONE)
            .authorizationGrantType(AuthorizationGrantType.AUTHORIZATION_CODE)
            .redirectUri("$origin/login/oauth2/code/{registrationId}")
            .scope("openid","profile").build()
        return InMemoryClientRegistrationRepository(registration)
    }

    @Bean
    fun learnerSecurity(http: HttpSecurity, @Value("\${eim.learner.browser-origin:http://127.0.0.1:5173}") origin: String, billing:com.zaratech.eim.billing.BillingConfiguration,
        clients:ClientRegistrationRepository,jdbc:JdbcTemplate,clock:Clock): SecurityFilterChain {
        val resolver=DefaultOAuth2AuthorizationRequestResolver(clients,"/oauth2/authorization")
        resolver.setAuthorizationRequestCustomizer { builder ->
            OAuth2AuthorizationRequestCustomizers.withPkce().accept(builder)
            builder.additionalParameters { it["prompt"]="login";it["max_age"]="0" }
        }
        return http
          .addFilterAfter(LocalSecurityFilter(jdbc,clock),SecurityContextHolderFilter::class.java)
          .headers { headers ->
              headers.contentSecurityPolicy { it.policyDirectives("default-src 'none'; frame-ancestors 'none'; base-uri 'none'") }
              headers.referrerPolicy { it.policy(ReferrerPolicyHeaderWriter.ReferrerPolicy.NO_REFERRER) }
          }
          .csrf { csrf -> if(billing.enabled)csrf.ignoringRequestMatchers("/api/v1/billing/webhooks/paystack") }
          .authorizeHttpRequests { auth ->
            if(billing.enabled)auth.requestMatchers(org.springframework.http.HttpMethod.POST,"/api/v1/billing/webhooks/paystack").permitAll()
            auth.requestMatchers("/api/v1/system","/api/v1/csrf","/actuator/health","/oauth2/authorization/**","/login/oauth2/**","/error").permitAll()
            auth.anyRequest().authenticated()
        }.oauth2Login { oauth -> oauth.authorizationEndpoint { it.authorizationRequestResolver(resolver) }; oauth.defaultSuccessUrl("$origin/",true) }
            .exceptionHandling { it.authenticationEntryPoint(HttpStatusEntryPoint(HttpStatus.UNAUTHORIZED)) }
            .logout { it.logoutSuccessHandler(HttpStatusReturningLogoutSuccessHandler(HttpStatus.NO_CONTENT)) }
            // Default Spring Security synchronizer-token CSRF protection remains enabled.
            .sessionManagement { it.sessionFixation { fixation -> fixation.changeSessionId() } }
            .build()
    }
}
