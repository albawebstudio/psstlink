import type { PsstlinkEnv } from '../../types/cloudflare-env'
import { nowUnix } from './secrets'

export type SecretMetaResult =
  | {
      ok: true
      requiresPassphrase: boolean
      expiresAt: number
      kdfSalt: string
    }
  | { ok: false; reason: 'not_found' | 'expired' }

export async function fetchSecretMeta(
  env: PsstlinkEnv,
  secretId: string,
): Promise<SecretMetaResult> {
  const now = nowUnix()

  const row = await env.DB.prepare(
    'SELECT requires_passphrase, expires_at, kdf_salt FROM secrets WHERE id = ?1',
  )
    .bind(secretId)
    .first<{
      requires_passphrase: number
      expires_at: number
      kdf_salt: string
    }>()

  if (!row) {
    return { ok: false, reason: 'not_found' }
  }

  if (row.expires_at <= now) {
    await env.DB.prepare('DELETE FROM secrets WHERE id = ?1').bind(secretId).run()
    return { ok: false, reason: 'expired' }
  }

  return {
    ok: true,
    requiresPassphrase: row.requires_passphrase === 1,
    expiresAt: row.expires_at,
    kdfSalt: row.kdf_salt,
  }
}