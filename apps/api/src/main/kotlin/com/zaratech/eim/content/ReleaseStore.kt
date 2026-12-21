package com.zaratech.eim.content

import org.springframework.beans.factory.annotation.Value
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty
import org.springframework.http.HttpStatus
import org.springframework.jdbc.core.JdbcTemplate
import org.springframework.jdbc.core.RowMapper
import org.springframework.stereotype.Service
import org.springframework.transaction.support.TransactionTemplate
import org.springframework.web.server.ResponseStatusException
import java.nio.file.Path
import java.util.UUID

data class Publication(val releaseId: String?, val version: Long)
data class ReleaseSummary(val releaseId: String, val snapshotSha: String, val profile: String, val versionLabel: String,
    val sourceCommit: String, val scope: List<String>, val revoked: Boolean, val previouslyPublished: Boolean)
data class PublicationCommand(val expectedVersion: Long, val requestKey: UUID, val reason: String)

@Service
@ConditionalOnProperty(name = ["eim.learner.enabled"], havingValue = "true")
class ReleaseStore(private val jdbc: JdbcTemplate, private val tx: TransactionTemplate,
    @Value("\${eim.content.bundles:}") bundles: String,
    @Value("\${eim.content.trusted-manifests:}") trustedManifestDigests: String,private val staging:com.zaratech.eim.platform.StagingPolicy) {
    private fun <T:Any> transaction(f:()->T):T = tx.execute { f() }!!
    private fun missing():Nothing = throw ResponseStatusException(HttpStatus.NOT_FOUND)
    private fun conflict():Nothing = throw ResponseStatusException(HttpStatus.CONFLICT)
    private fun forbidden():Nothing = throw ResponseStatusException(HttpStatus.FORBIDDEN)

    init {
        val paths=bundles.split(',').map(String::trim).filter(String::isNotEmpty)
        val trusted=trustedManifestDigests.split(',').map(String::trim).filter(String::isNotEmpty).toSet()
        require(trusted.all { Regex("[0-9a-f]{64}").matches(it) } && paths.size<=20)
        // Validate every configured bundle before opening its import transaction.
        val validated=paths.map { ContentBundle.load(Path.of(it),trusted) }
        transaction {
            if(staging.enabled) {
                require(validated.size==1 && validated.single().snapshot.profile=="DEV_FIXTURE" &&
                    validated.single().snapshot.releaseId==com.zaratech.eim.platform.StagingPolicy.MANIFEST)
                require(jdbc.queryForObject("SELECT count(*) FROM content_release WHERE release_id<>?",Long::class.java,
                    validated.single().snapshot.releaseId)==0L) {"Staging needs its own dedicated draft-only database."}
            }
            validated.forEach(::stage)
            if(staging.enabled)activateStagingFixture(validated.single().snapshot.releaseId)
            true
        }
    }

    private fun activateStagingFixture(id:String) {
        val p=pointer("FOR UPDATE")
        require(p.releaseId==id || (p.releaseId==null && p.version==0L)) {"Staging publication is not an eligible pristine or existing pinned preview."}
        require(jdbc.queryForObject("SELECT revoked_at IS NULL FROM content_release WHERE release_id=?",Boolean::class.java,id)==true)
        if(p.releaseId==id)return
        // System actor has no active account or grant; never promotes draft status.
        val actor=UUID.fromString("00000000-0000-4000-8000-000000000001")
        jdbc.update("""INSERT INTO learner_account(account_id,issuer,subject,active,created_at)
            VALUES (?,'urn:eim:staging-bootstrap','pinned-preview',false,now()) ON CONFLICT DO NOTHING""",actor)
        jdbc.update("UPDATE content_publication SET release_id=?,version=1 WHERE singleton",id)
        jdbc.update("""INSERT INTO content_publication_audit(version,actor_id,request_key,action,target_release,result_release,reason)
            VALUES (1,?,?,'publish',?,?,'Owner-only staging draft bootstrap; not an approved release')""",actor,UUID.randomUUID(),id,id)
    }

    private fun stage(bundle:ContentBundle) {
        val s=bundle.snapshot
        val existing=jdbc.query("SELECT manifest_text FROM content_release WHERE release_id=?",RowMapper { r,_->r.getString(1) },s.releaseId).singleOrNull()
        if(existing!=null) {
            require(existing==bundle.manifest) { "Manifest identity conflict" }
            return // Import retries cannot mutate an immutable or revoked release.
        }
        jdbc.update("""INSERT INTO content_release(release_id,snapshot_sha,profile,version_label,manifest_text,validation_text,catalogue)
            VALUES (?,?,?,?,?,?,CAST(? AS jsonb))""",s.releaseId,s.snapshotSha,s.profile,bundle.version,bundle.manifest,bundle.validation,s.catalogue.toString())
        s.catalogue.array("modules").forEach { jdbc.update("INSERT INTO content_module VALUES (?,?)",s.releaseId,it.string("id")) }
        for(a in bundle.artifacts) {
            jdbc.update("""INSERT INTO content_artifact_revision(kind,artifact_id,revision,module_id,sha256,raw_text)
                VALUES (?,?,?,?,?,?) ON CONFLICT DO NOTHING""",a.kind,a.id,a.revision,a.module,a.sha,a.raw)
            val stored=jdbc.queryForMap("""SELECT module_id,sha256,raw_text FROM content_artifact_revision
                WHERE kind=? AND artifact_id=? AND revision=?""",a.kind,a.id,a.revision)
            require(stored["module_id"]==a.module && stored["sha256"]==a.sha && stored["raw_text"]==a.raw) { "Artifact revision bytes changed; bump revision" }
            jdbc.update("INSERT INTO content_release_artifact VALUES (?,?,?,?,?)",s.releaseId,a.kind,a.id,a.revision,a.module)
            if(a.kind=="card") {
                jdbc.update("""INSERT INTO preview_card_revision(snapshot_sha,card_id,revision,module_id)
                    VALUES (?,?,?,?) ON CONFLICT DO NOTHING""",s.snapshotSha,a.id,a.revision,a.module)
                require(jdbc.queryForObject("SELECT module_id FROM preview_card_revision WHERE snapshot_sha=? AND card_id=? AND revision=?",
                    String::class.java,s.snapshotSha,a.id,a.revision)==a.module) { "Existing study membership mismatch" }
            }
        }
        s.companions.values.forEach { c ->
            jdbc.update("INSERT INTO content_practice_companion VALUES (?,?,?,?,?,?)",s.releaseId,c.id,c.moduleId,c.path,c.sha256,c.raw)
        }
        s.links.forEach { (card,notes) ->
            notes.forEach { note ->
                jdbc.update("""INSERT INTO content_teaching_link(release_id,module_id,card_id,card_revision,note_id,note_revision)
                    VALUES (?,?,?,?,?,?)""",s.releaseId,s.cards.getValue(card).string("module_id"),card,s.cards.getValue(card).number("revision"),
                    note,s.notes.getValue(note).number("revision"))
            }
        }
    }

    private fun pointer(lock:String=""):Publication =
        jdbc.query("SELECT release_id,version FROM content_publication WHERE singleton $lock",
            RowMapper { r,_->Publication(r.getString("release_id"),r.getLong("version")) }).single()

    fun status():Pair<String,Long> = jdbc.query("""SELECT p.version,r.profile FROM content_publication p
        LEFT JOIN content_release r ON r.release_id=p.release_id AND r.revoked_at IS NULL WHERE p.singleton""",
        RowMapper { r,_->(when(r.getString("profile")) {
            "DEV_FIXTURE"->"development-preview"
            "APPROVED_RELEASE"->"approved-release"
            else->"not-loaded"
        }) to r.getLong("version") }).single()

    // Hold the active pointer's shared row lock for the content-dependent request,
    // including study write/reveal. A publication command cannot race that operation.
    fun <T:Any> withActive(f:(ContentSnapshot)->T):T = transaction {
        val id=pointer("FOR SHARE").releaseId ?: missing()
        f(snapshot(id))
    }

    fun <T:Any> withOptionalActive(f:(ContentSnapshot?)->T):T = transaction {
        f(pointer("FOR SHARE").releaseId?.let(::snapshot))
    }

    // Only one immutable release retained in process; active-pointer and revocation
    // checks always hit PostgreSQL before the memoized projection is used.
    @Volatile private var cached:ContentSnapshot?=null
    private fun snapshot(id:String):ContentSnapshot {
        val release=jdbc.queryForList("""SELECT release_id,snapshot_sha,profile,version_label,catalogue::text catalogue
            FROM content_release WHERE release_id=? AND revoked_at IS NULL""",id).singleOrNull() ?: missing()
        cached?.takeIf { it.releaseId==id }?.let { return it }
        val notes=linkedMapOf<String,tools.jackson.databind.JsonNode>()
        val cards=linkedMapOf<String,tools.jackson.databind.JsonNode>()
        jdbc.query("""SELECT a.kind,a.artifact_id,a.raw_text FROM content_release_artifact m JOIN content_artifact_revision a
            USING(kind,artifact_id,revision,module_id) WHERE m.release_id=? ORDER BY a.artifact_id""",
            RowMapper { r,_ -> Triple(r.getString(1),r.getString(2),parse(r.getString(3))) },id)
            .forEach { (kind,artifact,payload)->(if(kind=="note") notes else cards)[artifact]=payload }
        val links=jdbc.query("SELECT card_id,note_id FROM content_teaching_link WHERE release_id=? ORDER BY card_id,note_id",
            RowMapper { r,_->r.getString(1) to r.getString(2) },id).groupBy({it.first},{it.second})
        val companions=jdbc.query("""SELECT companion_id,module_id,source_path,sha256,raw_text FROM content_practice_companion
            WHERE release_id=? ORDER BY companion_id""",RowMapper { r,_->PracticeCompanion(r.getString(1),r.getString(2),r.getString(3),r.getString(4),r.getString(5)) },id).associateBy { it.id }
        return ContentSnapshot(id,release["snapshot_sha"] as String,release["profile"] as String,release["version_label"] as String,parse(release["catalogue"] as String),notes,cards,links,companions).also { cached=it }
    }

    fun hasGrant(actor:UUID):Boolean = jdbc.queryForObject("""SELECT EXISTS(SELECT 1 FROM content_operator_grant g
        JOIN learner_account a USING(account_id) WHERE g.account_id=? AND a.active)""",Boolean::class.java,actor)==true

    private fun requireGrant(actor:UUID) {
        // Lock grant and account for the command (revocation/suspension serializes).
        if(jdbc.query("""SELECT g.account_id FROM content_operator_grant g JOIN learner_account a USING(account_id)
            WHERE g.account_id=? AND a.active FOR SHARE OF g,a""",RowMapper { r,_->r.getObject(1,UUID::class.java) },actor).isEmpty()) forbidden()
    }

    private val summariesSql="""SELECT r.release_id,r.snapshot_sha,r.profile,r.version_label,r.manifest_text,
        r.revoked_at IS NOT NULL revoked,EXISTS(SELECT 1 FROM content_publication_audit a
        WHERE a.action IN ('publish','rollback') AND a.target_release=r.release_id) published FROM content_release r"""
    private val summaryMapper=RowMapper { r,_ ->
        val m=parse(r.getString("manifest_text"))
        ReleaseSummary(r.getString("release_id"),r.getString("snapshot_sha"),r.getString("profile"),r.getString("version_label"),
            m.string("sourceCommit"),m.get("scope").texts(),r.getBoolean("revoked"),r.getBoolean("published"))
    }

    fun list(actor:UUID):Map<String,Any> = transaction {
        // Pointer before actor lock everywhere; study operations use the same order.
        val p=pointer("FOR SHARE");requireGrant(actor)
        mapOf("publication" to p,"releases" to jdbc.query("$summariesSql ORDER BY r.staged_at,r.release_id",summaryMapper))
    }
    fun preview(actor:UUID,id:String):Map<String,Any> = transaction {
        pointer("FOR SHARE");requireGrant(actor)
        val summary=jdbc.query("$summariesSql WHERE r.release_id=?",summaryMapper,id).singleOrNull() ?: missing()
        if(summary.revoked) conflict()
        val s=snapshot(id)
        mapOf("release" to summary,"catalogue" to s.catalogue,"practiceCompanionCount" to s.companions.size)
    }

    fun change(actor:UUID,id:String,action:String,command:PublicationCommand):Publication = transaction {
        val p=pointer("FOR UPDATE");requireGrant(actor)
        if(command.reason.isBlank() || command.reason.length>500 || command.expectedVersion<0 || action !in setOf("publish","rollback","revoke"))
            throw ResponseStatusException(HttpStatus.UNPROCESSABLE_ENTITY)
        val replay=jdbc.queryForList("""SELECT version,action,target_release,result_release,reason FROM content_publication_audit
            WHERE actor_id=? AND request_key=?""",actor,command.requestKey).singleOrNull()
        if(replay!=null) {
            val version=(replay["version"] as Number).toLong()
            if(replay["action"]!=action || replay["target_release"]!=id || replay["reason"]!=command.reason || version-1!=command.expectedVersion) conflict()
            return@transaction Publication(replay["result_release"] as String?,version)
        }
        if(p.version!=command.expectedVersion) conflict()
        val target=jdbc.query("$summariesSql WHERE r.release_id=?",summaryMapper,id).singleOrNull() ?: missing()
        if(target.revoked) conflict()
        if(action=="publish" && (target.previouslyPublished || p.releaseId==id)) conflict()
        if(action=="rollback" && (!target.previouslyPublished || p.releaseId==id)) conflict()
        // A new publication must not silently downgrade an artifact already published.
        if(action=="publish" && jdbc.queryForObject("""SELECT EXISTS(
            SELECT 1 FROM content_release_artifact candidate JOIN content_release_artifact old USING(kind,artifact_id)
            JOIN content_publication_audit audit ON audit.target_release=old.release_id AND audit.action IN ('publish','rollback')
            WHERE candidate.release_id=? AND candidate.revision<old.revision)""",Boolean::class.java,id)==true) conflict()
        val next=if(action=="revoke") {
            jdbc.update("UPDATE content_release SET revoked_at=now() WHERE release_id=?",id)
            if(p.releaseId==id) null else p.releaseId
        } else id
        if(p.releaseId!=null && p.releaseId!=next) {
            jdbc.update("""UPDATE learner_rehearsal_item i SET elapsed_ms=i.elapsed_ms+
                GREATEST(0,CAST(EXTRACT(EPOCH FROM (clock_timestamp()-r.running_since))*1000 AS bigint))
                FROM learner_rehearsal r WHERE i.account_id=r.account_id AND i.rehearsal_id=r.rehearsal_id
                AND i.ordinal=r.cursor AND r.release_id=? AND r.status='ACTIVE' AND r.running_since IS NOT NULL""",p.releaseId)
            jdbc.update("""UPDATE learner_rehearsal SET status='INVALIDATED',running_since=NULL,ended_at=clock_timestamp(),version=version+1
                WHERE release_id=? AND status='ACTIVE'""",p.releaseId)
            jdbc.update("""UPDATE learner_study_queue SET status='INVALIDATED',ended_at=now(),version=version+1
                WHERE release_id=? AND status='ACTIVE'""",p.releaseId)
            // A pointer switch interrupts unfinished sessions rather than silently
            // replacing their release. Completed evidence remains immutable.
            jdbc.update("""UPDATE preview_study_item SET invalidated_at=now(),version=version+1
                WHERE reviewed_at IS NULL AND invalidated_at IS NULL AND
                (release_id=? OR (release_id IS NULL AND snapshot_sha=(SELECT snapshot_sha FROM content_release WHERE release_id=?)))""",
                p.releaseId,p.releaseId)
        }
        if(action=="revoke") jdbc.update("""UPDATE preview_study_item SET invalidated_at=now(),version=version+1
            WHERE release_id=? AND reviewed_at IS NULL AND invalidated_at IS NULL""",id)
        jdbc.update("UPDATE content_publication SET release_id=?,version=? WHERE singleton",next,p.version+1)
        jdbc.update("""INSERT INTO content_publication_audit(version,actor_id,request_key,action,target_release,prior_release,result_release,reason)
            VALUES (?,?,?,?,?,?,?,?)""",p.version+1,actor,command.requestKey,action,id,p.releaseId,next,command.reason)
        Publication(next,p.version+1)
    }
}
