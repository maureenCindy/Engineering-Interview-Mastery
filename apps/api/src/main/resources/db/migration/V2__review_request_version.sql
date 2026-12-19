-- Preserve the exact version used by a successful review for retry conflict checks.
ALTER TABLE preview_review_attempt ADD COLUMN expected_version bigint;
UPDATE preview_review_attempt r SET expected_version=i.version-1
FROM preview_study_item i WHERE i.account_id=r.account_id AND i.item_id=r.item_id;
ALTER TABLE preview_review_attempt ALTER COLUMN expected_version SET NOT NULL;
ALTER TABLE preview_review_attempt ADD CONSTRAINT expected_version_nonnegative CHECK (expected_version >= 0);
