CREATE TABLE IF NOT EXISTS site_ads (
 id TEXT PRIMARY KEY,
 title TEXT NOT NULL CHECK(char_length(title) BETWEEN 2 AND 120),
 description TEXT NOT NULL DEFAULT '',
 image_url TEXT NOT NULL DEFAULT '',
 destination_url TEXT NOT NULL DEFAULT '',
 advertiser TEXT NOT NULL DEFAULT '',
 enabled BOOLEAN NOT NULL DEFAULT FALSE,
 starts_at TIMESTAMPTZ,
 ends_at TIMESTAMPTZ,
 created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
 updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS site_ads_rotation_idx ON site_ads(enabled,starts_at,ends_at);
