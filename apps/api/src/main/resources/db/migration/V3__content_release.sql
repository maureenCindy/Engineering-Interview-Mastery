-- Canonical content is immutable, separate from learner records. The old
-- snapshot identity is retained so existing development review history survives.
CREATE TABLE content_release (
    release_id text PRIMARY KEY CHECK (release_id ~ '^[0-9a-f]{64}$'),
    snapshot_sha text NOT NULL CHECK (snapshot_sha ~ '^[0-9a-f]{64}$'),
    profile text NOT NULL CHECK (profile IN ('DEV_FIXTURE','APPROVED_RELEASE')),
    version_label text NOT NULL,
    manifest_text text NOT NULL,
    validation_text text NOT NULL,
    catalogue jsonb NOT NULL,
    staged_at timestamptz NOT NULL DEFAULT now(),
    revoked_at timestamptz,
    UNIQUE (profile, version_label)
);
CREATE TABLE content_module (
    release_id text NOT NULL REFERENCES content_release(release_id),
    module_id text NOT NULL,
    PRIMARY KEY (release_id,module_id)
);
CREATE TABLE content_artifact_revision (
    kind text NOT NULL CHECK (kind IN ('note','card')),
    artifact_id text NOT NULL,
    revision integer NOT NULL CHECK (revision > 0),
    module_id text NOT NULL,
    sha256 text NOT NULL CHECK (sha256 ~ '^[0-9a-f]{64}$'),
    raw_text text NOT NULL,
    PRIMARY KEY (kind,artifact_id,revision),
    UNIQUE (kind,artifact_id,revision,module_id)
);
CREATE TABLE content_release_artifact (
    release_id text NOT NULL,
    kind text NOT NULL,
    artifact_id text NOT NULL,
    revision integer NOT NULL,
    module_id text NOT NULL,
    PRIMARY KEY (release_id,kind,artifact_id),
    UNIQUE (release_id,kind,artifact_id,revision,module_id),
    FOREIGN KEY (release_id,module_id) REFERENCES content_module,
    FOREIGN KEY (kind,artifact_id,revision,module_id) REFERENCES content_artifact_revision(kind,artifact_id,revision,module_id)
);
CREATE TABLE content_teaching_link (
    release_id text NOT NULL,
    module_id text NOT NULL,
    card_kind text NOT NULL DEFAULT 'card' CHECK (card_kind='card'),
    card_id text NOT NULL,
    card_revision integer NOT NULL,
    note_kind text NOT NULL DEFAULT 'note' CHECK (note_kind='note'),
    note_id text NOT NULL,
    note_revision integer NOT NULL,
    PRIMARY KEY (release_id,card_id,note_id),
    FOREIGN KEY (release_id,card_kind,card_id,card_revision,module_id)
        REFERENCES content_release_artifact(release_id,kind,artifact_id,revision,module_id),
    FOREIGN KEY (release_id,note_kind,note_id,note_revision,module_id)
        REFERENCES content_release_artifact(release_id,kind,artifact_id,revision,module_id)
);
CREATE TABLE content_publication (
    singleton boolean PRIMARY KEY DEFAULT true CHECK (singleton),
    release_id text REFERENCES content_release(release_id),
    version bigint NOT NULL DEFAULT 0 CHECK (version >= 0)
);
INSERT INTO content_publication(singleton) VALUES (true);
-- Grants are provisioned by a separate trusted administrator, not by an API.
CREATE TABLE content_operator_grant (
    account_id uuid PRIMARY KEY REFERENCES learner_account(account_id)
);
CREATE TABLE content_publication_audit (
    version bigint PRIMARY KEY,
    actor_id uuid NOT NULL REFERENCES learner_account(account_id),
    request_key uuid NOT NULL,
    action text NOT NULL CHECK (action IN ('publish','rollback','revoke')),
    target_release text NOT NULL REFERENCES content_release(release_id),
    prior_release text REFERENCES content_release(release_id),
    result_release text REFERENCES content_release(release_id),
    reason text NOT NULL CHECK (length(reason) BETWEEN 1 AND 500),
    occurred_at timestamptz NOT NULL DEFAULT now(),
    UNIQUE (actor_id,request_key)
);
