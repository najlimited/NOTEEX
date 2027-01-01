-- Founder-managed payment methods and purchase requests
CREATE TABLE IF NOT EXISTS payment_methods (
 id TEXT PRIMARY KEY,
 name TEXT NOT NULL CHECK(char_length(name) BETWEEN 2 AND 80),
 provider TEXT NOT NULL CHECK(char_length(provider) BETWEEN 2 AND 40),
 account_label TEXT NOT NULL DEFAULT '',
 account_value TEXT NOT NULL DEFAULT '',
 instructions TEXT NOT NULL DEFAULT '',
 enabled BOOLEAN NOT NULL DEFAULT FALSE,
 created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
 updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS payment_methods_enabled_idx ON payment_methods(enabled,created_at DESC);
CREATE TABLE IF NOT EXISTS purchase_requests (
 id TEXT PRIMARY KEY,
 user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 item_name TEXT NOT NULL CHECK(char_length(item_name) BETWEEN 2 AND 160),
 details TEXT NOT NULL DEFAULT '',
 status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','contacted','approved','rejected','completed')),
 admin_note TEXT NOT NULL DEFAULT '',
 reviewed_by TEXT REFERENCES users(id) ON DELETE SET NULL,
 reviewed_at TIMESTAMPTZ,
 created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS purchase_requests_status_idx ON purchase_requests(status,created_at DESC);
