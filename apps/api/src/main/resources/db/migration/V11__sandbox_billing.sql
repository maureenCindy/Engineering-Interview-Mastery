-- Test-only provider namespace. Actual provider activation is separately gated.
CREATE TABLE billing_checkout (
    reference text PRIMARY KEY,
    account_id uuid NOT NULL REFERENCES learner_account(account_id),
    provider text NOT NULL CHECK (provider IN ('simulator','paystack-test')),
    request_key uuid NOT NULL,
    offer_version text NOT NULL,
    plan_code text NOT NULL,
    amount_minor bigint NOT NULL CHECK (amount_minor>0),
    currency text NOT NULL CHECK (currency='ZAR'),
    current boolean NOT NULL DEFAULT true,
    provider_state text NOT NULL DEFAULT 'PENDING' CHECK (provider_state IN ('PENDING','FAILED','ACTIVE','PAST_DUE','NON_RENEWING','ENDED','REVOKED')),
    subscription_ref text,
    customer_ref text,
    generation bigint NOT NULL DEFAULT 0,
    reconciled_generation bigint NOT NULL DEFAULT 0 CHECK (reconciled_generation<=generation),
    cancel_pending boolean NOT NULL DEFAULT false,
    safety_hold boolean NOT NULL DEFAULT false,
    created_at timestamptz NOT NULL DEFAULT now(),
    reconciled_at timestamptz,
    UNIQUE(account_id,provider,request_key),
    UNIQUE(provider,subscription_ref),
    UNIQUE(reference,provider),
    CHECK ((subscription_ref IS NULL)=(customer_ref IS NULL))
);
CREATE UNIQUE INDEX billing_one_current ON billing_checkout(account_id,provider) WHERE current;
CREATE INDEX billing_checkout_pending ON billing_checkout(provider,generation,reconciled_generation) WHERE current;
CREATE TABLE billing_customer (
    provider text NOT NULL,
    customer_ref text NOT NULL,
    account_id uuid NOT NULL REFERENCES learner_account(account_id),
    PRIMARY KEY(provider,customer_ref),
    UNIQUE(provider,account_id)
);
CREATE TABLE billing_payment_fact (
    provider text NOT NULL,
    payment_ref text NOT NULL,
    checkout_ref text NOT NULL,
    period_start timestamptz NOT NULL,
    period_end timestamptz NOT NULL CHECK(period_end>period_start),
    amount_minor bigint NOT NULL CHECK(amount_minor>0),
    currency text NOT NULL CHECK(currency='ZAR'),
    revoked boolean NOT NULL DEFAULT false,
    PRIMARY KEY(provider,payment_ref),
    UNIQUE(checkout_ref,period_start),
    FOREIGN KEY(checkout_ref,provider) REFERENCES billing_checkout(reference,provider)
);
CREATE INDEX billing_paid_periods ON billing_payment_fact(checkout_ref,period_start);
CREATE TABLE billing_notification (
    provider text NOT NULL,
    fingerprint text NOT NULL CHECK(length(fingerprint)=64),
    checkout_ref text NOT NULL,
    event_type text NOT NULL,
    generation bigint NOT NULL,
    received_at timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY(provider,fingerprint),
    FOREIGN KEY(checkout_ref,provider) REFERENCES billing_checkout(reference,provider)
);
CREATE TABLE billing_operator_grant (
    account_id uuid PRIMARY KEY REFERENCES learner_account(account_id)
);

-- Independent, durable simulated provider ledger. No FK to the app's payment
-- facts: notification delivery or app verification cannot create provider effects.
CREATE TABLE billing_sim_subscription (
    reference text PRIMARY KEY,
    customer_ref text NOT NULL,
    subscription_ref text NOT NULL UNIQUE,
    plan_code text NOT NULL,
    amount_minor bigint NOT NULL,
    currency text NOT NULL,
    state text NOT NULL CHECK(state IN ('PENDING','FAILED','ACTIVE','PAST_DUE','NON_RENEWING','ENDED','REVOKED')),
    created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE billing_sim_payment (
    payment_ref text PRIMARY KEY,
    reference text NOT NULL REFERENCES billing_sim_subscription(reference),
    period_start timestamptz NOT NULL,
    period_end timestamptz NOT NULL CHECK(period_end>period_start),
    amount_minor bigint NOT NULL,
    currency text NOT NULL,
    revoked boolean NOT NULL DEFAULT false,
    UNIQUE(reference,period_start)
);
