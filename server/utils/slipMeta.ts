import type { PsstlinkEnv } from '../../types/cloudflare-env'
import { nowUnix } from './slips'

export type SlipMetaResult =
  | {
      ok: true
      requiresPassphrase: boolean
      expiresAt: number
      kdfSalt: string
    }
  | { ok: false; reason: 'not_found' | 'expired' }

export async function fetchSlipMeta(
  env: PsstlinkEnv,
  slipId: string,
): Promise<SlipMetaResult> {
  const now = nowUnix()

  const row = await env.DB.prepare(
    'SELECT requires_passphrase, expires_at, kdf_salt FROM slips WHERE id = ?1',
  )
    .bind(slipId)
    .first<{
      requires_passphrase: number
      expires_at: number
      kdf_salt: string
    }>()

  if (!row) {
    return { ok: false, reason: 'not_found' }
  }

  if (row.expires_at <= now) {
    await env.DB.prepare('DELETE FROM slips WHERE id = ?1').bind(slipId).run()
    return { ok: false, reason: 'expired' }
  }

  return {
    ok: true,
    requiresPassphrase: row.requires_passphrase === 1,
    expiresAt: row.expires_at,
    kdfSalt: row.kdf_salt,
  }
}