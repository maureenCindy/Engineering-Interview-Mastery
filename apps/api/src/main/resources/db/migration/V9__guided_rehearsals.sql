CREATE TABLE learner_rehearsal (
    account_id uuid NOT NULL REFERENCES learner_account(account_id),
    rehearsal_id uuid NOT NULL,
    release_id text NOT NULL,
    snapshot_sha text NOT NULL,
    companion_id text NOT NULL DEFAULT 'candidate' CHECK (companion_id='candidate'),
    mode text NOT NULL CHECK (mode IN ('mock','lab')),
    lab_path text CHECK (lab_path IN ('lost-update','unsafe-publication')),
    target_role text NOT NULL CHECK (target_role IN ('Senior','Staff','Principal')),
    status text NOT NULL CHECK (status IN ('ACTIVE','COMPLETE','ABANDONED','INVALIDATED')),
    cursor integer NOT NULL DEFAULT 0 CHECK (cursor>=0),
    size integer NOT NULL CHECK (size BETWEEN 1 AND 4),
    version bigint NOT NULL DEFAULT 0 CHECK (version>=0),
    running_since timestamptz,
    created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
    ended_at timestamptz,
    PRIMARY KEY (account_id,rehearsal_id),
    UNIQUE (account_id,rehearsal_id,release_id,snapshot_sha),
    FOREIGN KEY (release_id,snapshot_sha) REFERENCES content_release(release_id,snapshot_sha),
    FOREIGN KEY (release_id,companion_id) REFERENCES content_practice_companion(release_id,companion_id),
    CHECK ((mode='lab')=(lab_path IS NOT NULL)),
    CHECK ((mode='lab' AND size=1) OR (mode='mock' AND size=4)),
    CHECK (cursor<=size),
    CHECK ((status='COMPLETE')=(cursor=size)),
    CHECK ((status='ACTIVE')=(ended_at IS NULL)),
    CHECK (status='ACTIVE' OR running_since IS NULL)
);
CREATE UNIQUE INDEX one_active_rehearsal ON learner_rehearsal(account_id) WHERE status='ACTIVE';
CREATE INDEX active_rehearsal_release ON learner_rehearsal(release_id) WHERE status='ACTIVE';
CREATE INDEX learner_rehearsal_history ON learner_rehearsal(account_id,created_at DESC);
CREATE TABLE learner_rehearsal_item (
    account_id uuid NOT NULL,
    rehearsal_id uuid NOT NULL,
    release_id text NOT NULL,
    snapshot_sha text NOT NULL,
    ordinal integer NOT NULL CHECK (ordinal BETWEEN 0 AND 3),
    kind text NOT NULL CHECK (kind IN ('card','star')),
    artifact_kind text NOT NULL DEFAULT 'card' CHECK (artifact_kind='card'),
    card_id text,
    revision integer,
    module_id text NOT NULL CHECK (module_id='1.01'),
    star_companion_id text CHECK (star_companion_id='star'),
    planned_minutes integer NOT NULL CHECK (planned_minutes BETWEEN 1 AND 60),
    phase text NOT NULL CHECK (phase IN ('PROMPT','DEBRIEF','REVIEWED','SKIPPED')),
    elapsed_ms bigint NOT NULL DEFAULT 0 CHECK (elapsed_ms>=0),
    observations jsonb NOT NULL DEFAULT '{}'::jsonb CHECK (jsonb_typeof(observations)='object'),
    PRIMARY KEY (account_id,rehearsal_id,ordinal),
    FOREIGN KEY (account_id,rehearsal_id,release_id,snapshot_sha)
      REFERENCES learner_rehearsal(account_id,rehearsal_id,release_id,snapshot_sha),
    FOREIGN KEY (release_id,artifact_kind,card_id,revision,module_id)
      REFERENCES content_release_artifact(release_id,kind,artifact_id,revision,module_id),
    FOREIGN KEY (release_id,star_companion_id) REFERENCES content_practice_companion(release_id,companion_id),
    CHECK ((kind='card' AND card_id IS NOT NULL AND revision IS NOT NULL AND star_companion_id IS NULL)
        OR (kind='star' AND card_id IS NULL AND revision IS NULL AND star_companion_id IS NOT NULL))
);
