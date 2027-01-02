-- Legacy burnslip D1 schema (decommission after migration to psst/secrets).
CREATE TABLE IF NOT EXISTS slips (
  id TEXT PRIMARY KEY,
  encrypted_payload TEXT NOT NULL,
  client_iv TEXT NOT NULL,
  server_iv TEXT NOT NULL,
  kdf_salt TEXT NOT NULL,
  requires_passphrase INTEGER NOT NULL DEFAULT 0,
  encrypted_passphrase_verifier TEXT,
  verifier_iv TEXT,
  failed_attempts INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL,
  expires_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_slips_expires_at ON slips(expires_at);