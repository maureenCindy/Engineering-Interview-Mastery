-- Current-revision history lookup and stable-card history existence.
CREATE INDEX learner_review_exact_history ON preview_review_attempt
    (account_id,card_id,revision,reviewed_at DESC,snapshot_sha,item_id DESC);
CREATE INDEX learner_rehearsal_role_release ON learner_rehearsal
    (account_id,release_id,target_role,created_at DESC);
