-- A creation token survives individual story deletion without retaining the
-- story itself, preventing a delayed request from resurrecting deleted text.
CREATE TABLE learner_story_key (
    account_id uuid NOT NULL REFERENCES learner_account(account_id) ON DELETE CASCADE,
    story_id uuid NOT NULL,
    PRIMARY KEY (account_id,story_id)
);
CREATE TABLE learner_star_story (
    account_id uuid NOT NULL,
    story_id uuid NOT NULL,
    title text NOT NULL CHECK (length(title) BETWEEN 1 AND 120),
    target_role text NOT NULL CHECK (target_role IN ('Senior','Staff','Principal')),
    situation text NOT NULL CHECK (length(situation) <= 4000),
    task text NOT NULL CHECK (length(task) <= 4000),
    action text NOT NULL CHECK (length(action) <= 4000),
    result text NOT NULL CHECK (length(result) <= 4000),
    evidence text NOT NULL CHECK (length(evidence) <= 4000),
    reflection text NOT NULL CHECK (length(reflection) <= 4000),
    version bigint NOT NULL DEFAULT 1 CHECK (version > 0),
    updated_at timestamptz NOT NULL DEFAULT clock_timestamp(),
    PRIMARY KEY (account_id,story_id),
    FOREIGN KEY (account_id,story_id) REFERENCES learner_story_key(account_id,story_id) ON DELETE CASCADE
);
CREATE INDEX learner_story_updated ON learner_star_story(account_id,updated_at DESC,story_id);
