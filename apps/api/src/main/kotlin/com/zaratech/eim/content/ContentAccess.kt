package com.zaratech.eim.content

import com.zaratech.eim.preview.DevelopmentFixture
import org.springframework.beans.factory.ObjectProvider
import org.springframework.beans.factory.annotation.Value
import org.springframework.http.HttpStatus
import org.springframework.stereotype.Service
import org.springframework.web.server.ResponseStatusException

@Service
class ContentAccess(private val legacy:DevelopmentFixture, private val releaseStore:ObjectProvider<ReleaseStore>,
    @Value("\${eim.learner.enabled:false}") private val persistent:Boolean) {
    fun status():Pair<String,Long?> = if(persistent) releaseStore.getObject().status() else (if(legacy.available) "development-preview" else "not-loaded") to null
    fun <T:Any> withActive(f:(ContentSnapshot)->T):T {
        if(persistent) return releaseStore.getObject().withActive(f)
        val c=legacy.catalogue ?: throw ResponseStatusException(HttpStatus.NOT_FOUND)
        return f(ContentSnapshot(DevelopmentFixture.FIXTURE_SHA256,DevelopmentFixture.FIXTURE_SHA256,"DEV_FIXTURE","pinned-development-snapshot",c,
            legacy.notes,legacy.cards,legacy.cards.keys.associateWith { id -> legacy.relatedNotes(id).map { it.string("id") } }))
    }
}
