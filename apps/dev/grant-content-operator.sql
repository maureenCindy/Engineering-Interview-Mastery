-- Run with psql in the isolated synthetic learner DB only, after Flyway V3/V4.
-- Supply -v issuer=... -v subject=... from the trusted OIDC provider.
-- This is an explicit administrative action, never a web self-service grant.
BEGIN;
INSERT INTO learner_account(account_id,issuer,subject,created_at)
VALUES (gen_random_uuid(), :'issuer', :'subject', now())
ON CONFLICT (issuer,subject) DO NOTHING;
INSERT INTO content_operator_grant(account_id)
SELECT account_id FROM learner_account WHERE issuer=:'issuer' AND subject=:'subject' AND active
ON CONFLICT DO NOTHING;
COMMIT;
