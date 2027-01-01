-- Friends and paid verification foundations
CREATE TABLE IF NOT EXISTS verification_payments(
 id TEXT PRIMARY KEY,
 user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 plan_key TEXT NOT NULL CHECK(plan_key IN ('verified_monthly','verified_yearly')),
 amount_bdt INTEGER NOT NULL CHECK(amount_bdt>0),
 method TEXT NOT NULL CHECK(method IN ('bkash','nagad')),
 sender_number TEXT NOT NULL,
 transaction_id TEXT NOT NULL,
 status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','approved','rejected')),
 reviewed_by TEXT REFERENCES users(id) ON DELETE SET NULL,
 reviewed_at TIMESTAMPTZ,
 created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
 UNIQUE(method,transaction_id)
);
CREATE INDEX IF NOT EXISTS verification_payments_status_idx ON verification_payments(status,created_at DESC);
ALTER TABLE users ADD COLUMN IF NOT EXISTS verified_until TIMESTAMPTZ;
