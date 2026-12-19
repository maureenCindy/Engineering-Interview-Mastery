-- Isolated learner-state schema. Canonical content remains in its verified Git snapshot.
CREATE TABLE learner_account (
    account_id uuid PRIMARY KEY,
    issuer text NOT NULL,
    subject text NOT NULL,
    target_role text NOT NULL DEFAULT 'Senior' CHECK (target_role IN ('Senior','Staff','Principal')),
    profile_version bigint NOT NULL DEFAULT 0,
    active boolean NOT NULL DEFAULT true,
    created_at timestamptz NOT NULL,
    UNIQUE (issuer, subject)
);

CREATE TABLE preview_card_revision (
    snapshot_sha text NOT NULL CHECK (length(snapshot_sha) = 64),
    card_id text NOT NULL,
    revision integer NOT NULL CHECK (revision > 0),
    module_id text NOT NULL,
    PRIMARY KEY (snapshot_sha, card_id, revision)
);

CREATE TABLE preview_study_item (
    account_id uuid NOT NULL REFERENCES learner_account(account_id),
    item_id uuid NOT NULL,
    snapshot_sha text NOT NULL,
    card_id text NOT NULL,
    revision integer NOT NULL,
    target_role text NOT NULL CHECK (target_role IN ('Senior','Staff','Principal')),
    created_at timestamptz NOT NULL,
    attempted_at timestamptz,
    revealed_at timestamptz,
    assisted boolean NOT NULL DEFAULT false,
    reviewed_at timestamptz,
    version bigint NOT NULL DEFAULT 0,
    PRIMARY KEY (account_id,item_id),
    UNIQUE (account_id,item_id,snapshot_sha,card_id,revision),
    FOREIGN KEY (snapshot_sha,card_id,revision) REFERENCES preview_card_revision(snapshot_sha,card_id,revision),
    CHECK (revealed_at IS NULL OR attempted_at IS NOT NULL),
    CHECK (reviewed_at IS NULL OR revealed_at IS NOT NULL)
);
CREATE UNIQUE INDEX one_open_item_per_card ON preview_study_item(account_id,snapshot_sha,card_id,revision) WHERE reviewed_at IS NULL;

CREATE TABLE preview_review_attempt (
    account_id uuid NOT NULL,
    item_id uuid NOT NULL,
    request_key uuid NOT NULL,
    snapshot_sha text NOT NULL,
    card_id text NOT NULL,
    revision integer NOT NULL,
    rating text NOT NULL CHECK (rating IN ('Again','Hard','Good','Easy')),
    assisted boolean NOT NULL,
    target_role text NOT NULL CHECK (target_role IN ('Senior','Staff','Principal')),
    reviewed_at timestamptz NOT NULL,
    interval_minutes bigint NOT NULL CHECK (interval_minutes > 0),
    due_at timestamptz NOT NULL,
    scheduler_version text NOT NULL,
    PRIMARY KEY (account_id,item_id),
    UNIQUE (account_id,request_key),
    FOREIGN KEY (account_id,item_id,snapshot_sha,card_id,revision)
      REFERENCES preview_study_item(account_id,item_id,snapshot_sha,card_id,revision)
);

CREATE TABLE preview_card_review_state (
    account_id uuid NOT NULL REFERENCES learner_account(account_id),
    snapshot_sha text NOT NULL,
    card_id text NOT NULL,
    revision integer NOT NULL,
    last_reviewed_at timestamptz NOT NULL,
    due_at timestamptz NOT NULL,
    interval_minutes bigint NOT NULL CHECK (interval_minutes > 0),
    last_rating text NOT NULL CHECK (last_rating IN ('Again','Hard','Good','Easy')),
    version bigint NOT NULL DEFAULT 1,
    PRIMARY KEY (account_id,snapshot_sha,card_id,revision),
    FOREIGN KEY (snapshot_sha,card_id,revision) REFERENCES preview_card_revision(snapshot_sha,card_id,revision)
);
CREATE INDEX learner_due ON preview_card_review_state(account_id,snapshot_sha,due_at,card_id);
CREATE INDEX learner_review_history ON preview_review_attempt(account_id,snapshot_sha,reviewed_at DESC);
