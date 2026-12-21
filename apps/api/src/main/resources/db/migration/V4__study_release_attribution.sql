ALTER TABLE content_release ADD CONSTRAINT release_snapshot_unique UNIQUE (release_id,snapshot_sha);
ALTER TABLE preview_study_item ADD COLUMN release_id text;
ALTER TABLE preview_study_item ADD CONSTRAINT study_release_fk FOREIGN KEY (release_id,snapshot_sha)
    REFERENCES content_release(release_id,snapshot_sha);
ALTER TABLE preview_review_attempt ADD COLUMN release_id text;
ALTER TABLE preview_review_attempt ADD CONSTRAINT review_release_fk FOREIGN KEY (release_id,snapshot_sha)
    REFERENCES content_release(release_id,snapshot_sha);
CREATE INDEX learner_exact_revision_schedule ON preview_card_review_state(account_id,card_id,revision,last_reviewed_at DESC);
