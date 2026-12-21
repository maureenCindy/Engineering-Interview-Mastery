ALTER TABLE preview_study_item ADD COLUMN invalidated_at timestamptz;
DROP INDEX one_open_item_per_card;
CREATE UNIQUE INDEX one_open_item_per_card ON preview_study_item(account_id,snapshot_sha,card_id,revision)
WHERE reviewed_at IS NULL AND invalidated_at IS NULL;
