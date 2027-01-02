import { bytesToBase64Url } from '../../shared/crypto/encoding'
import type { PsstlinkEnv } from '../../types/cloudflare-env'
import {
  envelopeDecryptPayload,
  verifyPassphraseVerifier,
} from './crypto'
import { nowUnix } from './secrets'

const MAX_FAILED_ATTEMPTS = 3

export type BurnSecretFailureReason =
  | 'not_found'
  | 'expired'
  | 'unauthorized'
  | 'gone'

export type BurnSecretResult =
  | {
      ok: true
      ciphertext: string
      clientIv: string
      kdfSalt: string
    }
  | { ok: false; reason: BurnSecretFailureReason }

export async function burnSecretRecord(
  env: PsstlinkEnv,
  secretId: string,
  passphraseVerifier?: string,
): Promise<BurnSecretResult> {
  const now = nowUnix()

  const row = await env.DB.prepare(
    `SELECT encrypted_payload, client_iv, server_iv, kdf_salt,
            requires_passphrase, encrypted_passphrase_verifier, verifier_iv,
            failed_attempts, expires_at
     FROM secrets WHERE id = ?1`,
  )
    .bind(secretId)
    .first<{
      encrypted_payload: string
      client_iv: string
      server_iv: string
      kdf_salt: string
      requires_passphrase: number
      encrypted_passphrase_verifier: string | null
      verifier_iv: string | null
      failed_attempts: number
      expires_at: number
    }>()

  if (!row || row.expires_at <= now) {
    if (row) {
      await env.DB.prepare('DELETE FROM secrets WHERE id = ?1').bind(secretId).run()
    }
    return { ok: false, reason: row ? 'expired' : 'not_found' }
  }

  if (row.requires_passphrase === 1) {
    if (typeof passphraseVerifier !== 'string' || !passphraseVerifier) {
      return { ok: false, reason: 'unauthorized' }
    }

    if (
      !row.encrypted_passphrase_verifier ||
      !row.verifier_iv ||
      !(await verifyPassphraseVerifier(
        passphraseVerifier,
        row.encrypted_passphrase_verifier,
        row.verifier_iv,
        secretId,
        env.SERVER_PEPPER,
      ))
    ) {
      const nextAttempts = row.failed_attempts + 1
      if (nextAttempts >= MAX_FAILED_ATTEMPTS) {
        await env.DB.prepare('DELETE FROM secrets WHERE id = ?1').bind(secretId).run()
        return { ok: false, reason: 'gone' }
      }
      await env.DB.prepare(
        'UPDATE secrets SET failed_attempts = ?1 WHERE id = ?2',
      )
        .bind(nextAttempts, secretId)
        .run()
      return { ok: false, reason: 'unauthorized' }
    }
  }

  const deleted = await env.DB.prepare(
    `DELETE FROM secrets WHERE id = ?1 AND expires_at > ?2
     RETURNING encrypted_payload, client_iv, server_iv, kdf_salt`,
  )
    .bind(secretId, now)
    .first<{
      encrypted_payload: string
      client_iv: string
      server_iv: string
      kdf_salt: string
    }>()

  if (!deleted) {
    return { ok: false, reason: 'not_found' }
  }

  const clientCipher = await envelopeDecryptPayload(
    deleted.encrypted_payload,
    deleted.server_iv,
    secretId,
    env.SERVER_PEPPER,
  )

  return {
    ok: true,
    ciphertext: bytesToBase64Url(clientCipher),
    clientIv: deleted.client_iv,
    kdfSalt: deleted.kdf_salt,
  }
}