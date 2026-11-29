CREATE TABLE IF NOT EXISTS protocol_settings (
  id BIGSERIAL PRIMARY KEY,
  protocol_key TEXT NOT NULL UNIQUE,
  display_name TEXT NOT NULL,
  listen_port INTEGER NOT NULL CHECK (listen_port BETWEEN 1 AND 65535),
  enabled BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS protocol_settings_enabled_idx
  ON protocol_settings (enabled);
