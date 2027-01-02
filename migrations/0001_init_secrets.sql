CREATE TABLE IF NOT EXISTS secrets (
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

CREATE INDEX IF NOT EXISTS idx_secrets_expires_at ON secrets(expires_at);