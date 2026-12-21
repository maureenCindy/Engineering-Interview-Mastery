package com.zaratech.eim.practice

import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty
import org.springframework.http.HttpStatus
import org.springframework.jdbc.core.JdbcTemplate
import org.springframework.jdbc.core.RowMapper
import org.springframework.stereotype.Service
import org.springframework.transaction.support.TransactionTemplate
import org.springframework.web.server.ResponseStatusException
import java.time.OffsetDateTime
import java.util.UUID

data class StoryDraft(val title:String, val targetRole:String, val situation:String, val task:String,
    val action:String, val result:String, val evidence:String, val reflection:String)
data class StorySummary(val id:UUID,val title:String,val targetRole:String,val version:Long,val updatedAt:String)
data class Story(val id:UUID,val version:Long,val updatedAt:String,val draft:StoryDraft)

@Service
@ConditionalOnProperty(name=["eim.learner.enabled"],havingValue="true")
class StoryStore(private val jdbc:JdbcTemplate,private val tx:TransactionTemplate,private val billing:com.zaratech.eim.billing.BillingStore) {
    private fun missing():Nothing = throw ResponseStatusException(HttpStatus.NOT_FOUND)
    private fun conflict():Nothing = throw ResponseStatusException(HttpStatus.CONFLICT)
    private fun invalid():Nothing = throw ResponseStatusException(HttpStatus.UNPROCESSABLE_ENTITY)
    private fun <T:Any> transaction(f:()->T):T = tx.execute { f() }!!
    private fun lock(account:UUID) {
        if(jdbc.query("SELECT account_id FROM learner_account WHERE account_id=? AND active FOR UPDATE",
            RowMapper { r,_->r.getObject(1,UUID::class.java) },account).singleOrNull()==null)
            throw ResponseStatusException(HttpStatus.FORBIDDEN)
    }

    private fun validate(input:StoryDraft):StoryDraft {
        val d=input.copy(title=input.title.trim())
        if(d.title.length !in 1..120 || d.targetRole !in setOf("Senior","Staff","Principal") ||
            listOf(d.situation,d.task,d.action,d.result,d.evidence,d.reflection).any { it.length>4000 }) invalid()
        // Refuse invalid PostgreSQL text values rather than returning a database error.
        if(listOf(d.title,d.situation,d.task,d.action,d.result,d.evidence,d.reflection).any { '\u0000' in it }) invalid()
        return d
    }
    private val mapper=RowMapper { r,_ -> Story(r.getObject("story_id",UUID::class.java),r.getLong("version"),
        r.getObject("updated_at",OffsetDateTime::class.java).toInstant().toString(),StoryDraft(
            r.getString("title"),r.getString("target_role"),r.getString("situation"),r.getString("task"),
            r.getString("action"),r.getString("result"),r.getString("evidence"),r.getString("reflection"))) }
    private fun read(account:UUID,id:UUID):Story? = jdbc.query("SELECT * FROM learner_star_story WHERE account_id=? AND story_id=?",
        mapper,account,id).singleOrNull()
    fun list(account:UUID):List<StorySummary> = transaction {
        lock(account)
        jdbc.query("SELECT story_id,title,target_role,version,updated_at FROM learner_star_story WHERE account_id=? ORDER BY updated_at DESC,story_id",
            RowMapper { r,_->StorySummary(r.getObject("story_id",UUID::class.java),r.getString("title"),r.getString("target_role"),
                r.getLong("version"),r.getObject("updated_at",OffsetDateTime::class.java).toInstant().toString()) },account)
    }
    fun get(account:UUID,id:UUID):Story = transaction { lock(account); read(account,id) ?: missing() }
    fun export(account:UUID):List<Story> = transaction {
        lock(account)
        jdbc.query("SELECT * FROM learner_star_story WHERE account_id=? ORDER BY updated_at DESC,story_id",mapper,account)
    }
    fun create(account:UUID,id:UUID,input:StoryDraft):Story = transaction {
        lock(account)
        billing.requirePremium(account)
        val d=validate(input)
        val prior=read(account,id)
        if(prior!=null) {
            if(prior.version!=1L || prior.draft!=d) conflict()
            return@transaction prior
        }
        if(jdbc.queryForObject("SELECT count(*) FROM learner_star_story WHERE account_id=?",Long::class.java,account)!! >= 50) invalid()
        if(jdbc.update("INSERT INTO learner_story_key(account_id,story_id) VALUES (?,?) ON CONFLICT DO NOTHING",account,id)!=1) conflict()
        jdbc.update("""INSERT INTO learner_star_story(account_id,story_id,title,target_role,situation,task,action,result,evidence,reflection)
            VALUES (?,?,?,?,?,?,?,?,?,?)""",account,id,d.title,d.targetRole,d.situation,d.task,d.action,d.result,d.evidence,d.reflection)
        read(account,id)!!
    }
    fun update(account:UUID,id:UUID,version:Long,input:StoryDraft):Story = transaction {
        lock(account)
        val existing=read(account,id) ?: missing()
        if(existing.version!=version) conflict()
        val d=validate(input)
        jdbc.update("""UPDATE learner_star_story SET title=?,target_role=?,situation=?,task=?,action=?,result=?,evidence=?,reflection=?,
            version=version+1,updated_at=clock_timestamp() WHERE account_id=? AND story_id=?""",
            d.title,d.targetRole,d.situation,d.task,d.action,d.result,d.evidence,d.reflection,account,id)
        read(account,id)!!
    }
    fun delete(account:UUID,id:UUID,version:Long):Boolean = transaction {
        lock(account)
        val existing=read(account,id) ?: missing()
        if(existing.version!=version) conflict()
        jdbc.update("DELETE FROM learner_star_story WHERE account_id=? AND story_id=?",account,id)
        true
    }
}
