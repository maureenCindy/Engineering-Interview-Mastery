-- Minimized local closure marker. Original OIDC issuer/subject are replaced with
-- a pseudonymous digest; retained only to prevent automatic account resurrection.
ALTER TABLE learner_account ADD COLUMN closed_at timestamptz;
ALTER TABLE learner_account ADD CONSTRAINT closed_account_inactive
    CHECK (closed_at IS NULL OR (NOT active AND issuer='urn:eim:closed' AND length(subject)=64));
