CREATE TABLE learner_study_plan (
    account_id uuid PRIMARY KEY REFERENCES learner_account(account_id),
    pace integer NOT NULL CHECK (pace BETWEEN 1 AND 30),
    scope text NOT NULL CHECK (scope IN ('all','selected')),
    version bigint NOT NULL CHECK (version > 0)
);
CREATE TABLE learner_plan_module (
    account_id uuid NOT NULL REFERENCES learner_study_plan(account_id),
    module_id text NOT NULL,
    PRIMARY KEY (account_id,module_id)
);
CREATE TABLE learner_bookmark (
    account_id uuid NOT NULL REFERENCES learner_account(account_id),
    kind text NOT NULL,
    artifact_id text NOT NULL,
    revision integer NOT NULL,
    module_id text NOT NULL,
    release_id text NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (account_id,kind,artifact_id),
    FOREIGN KEY (release_id,kind,artifact_id,revision,module_id)
      REFERENCES content_release_artifact(release_id,kind,artifact_id,revision,module_id)
);
CREATE TABLE learner_study_queue (
    account_id uuid NOT NULL REFERENCES learner_account(account_id),
    queue_id uuid NOT NULL,
    request_key uuid NOT NULL,
    release_id text NOT NULL,
    snapshot_sha text NOT NULL,
    target_role text NOT NULL CHECK (target_role IN ('Senior','Staff','Principal')),
    plan_version bigint NOT NULL CHECK (plan_version >= 0),
    mode text NOT NULL CHECK (mode IN ('due','mixed')),
    status text NOT NULL CHECK (status IN ('ACTIVE','COMPLETE','ABANDONED','INVALIDATED')),
    cursor integer NOT NULL DEFAULT 0 CHECK (cursor >= 0),
    size integer NOT NULL CHECK (size BETWEEN 1 AND 30),
    version bigint NOT NULL DEFAULT 0,
    created_at timestamptz NOT NULL DEFAULT now(),
    ended_at timestamptz,
    PRIMARY KEY (account_id,queue_id),
    UNIQUE (account_id,request_key),
    UNIQUE (account_id,queue_id,release_id,snapshot_sha),
    FOREIGN KEY (release_id,snapshot_sha) REFERENCES content_release(release_id,snapshot_sha),
    CHECK (cursor <= size),
    CHECK ((status='ACTIVE') = (ended_at IS NULL)),
    CHECK ((status='COMPLETE') = (cursor=size))
);
CREATE UNIQUE INDEX one_active_learner_queue ON learner_study_queue(account_id) WHERE status='ACTIVE';
CREATE INDEX learner_queue_release ON learner_study_queue(release_id) WHERE status='ACTIVE';
CREATE TABLE learner_queue_card (
    account_id uuid NOT NULL,
    queue_id uuid NOT NULL,
    ordinal integer NOT NULL CHECK (ordinal >= 0),
    release_id text NOT NULL,
    snapshot_sha text NOT NULL,
    kind text NOT NULL DEFAULT 'card' CHECK (kind='card'),
    card_id text NOT NULL,
    revision integer NOT NULL,
    module_id text NOT NULL,
    reason text NOT NULL CHECK (reason IN ('due','relearn','new')),
    PRIMARY KEY (account_id,queue_id,ordinal),
    UNIQUE (account_id,queue_id,release_id,snapshot_sha,card_id,revision),
    UNIQUE (account_id,queue_id,card_id),
    FOREIGN KEY (account_id,queue_id,release_id,snapshot_sha)
      REFERENCES learner_study_queue(account_id,queue_id,release_id,snapshot_sha),
    FOREIGN KEY (release_id,kind,card_id,revision,module_id)
      REFERENCES content_release_artifact(release_id,kind,artifact_id,revision,module_id)
);
ALTER TABLE preview_study_item ADD COLUMN queue_id uuid;
ALTER TABLE preview_study_item ADD CONSTRAINT study_queue_card_fk
  FOREIGN KEY (account_id,queue_id,release_id,snapshot_sha,card_id,revision)
  REFERENCES learner_queue_card(account_id,queue_id,release_id,snapshot_sha,card_id,revision);
ALTER TABLE preview_study_item ADD CONSTRAINT queued_item_release_required CHECK (queue_id IS NULL OR release_id IS NOT NULL);
DROP INDEX one_open_item_per_card;
CREATE UNIQUE INDEX one_open_item_per_card ON preview_study_item(account_id,snapshot_sha,card_id,revision)
WHERE reviewed_at IS NULL AND invalidated_at IS NULL AND queue_id IS NULL;
CREATE UNIQUE INDEX one_item_per_queue_card ON preview_study_item(account_id,queue_id,card_id)
WHERE queue_id IS NOT NULL;
