import { bytesToBase64Url } from '../../../../shared/crypto/encoding'
import {
  envelopeDecryptPayload,
  verifyPassphraseVerifier,
} from '../../../utils/crypto'
import {
  assertValidSlipId,
  getCloudflareEnv,
  nowUnix,
  slipNotFound,
} from '../../../utils/slips'

const MAX_FAILED_ATTEMPTS = 3

interface BurnBody {
  passphraseVerifier?: string
}

export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, 'id')
  if (!id) {
    slipNotFound()
  }
  assertValidSlipId(id)

  const env = getCloudflareEnv(event)
  const now = nowUnix()

  const row = await env.DB.prepare(
    `SELECT encrypted_payload, client_iv, server_iv, kdf_salt,
            requires_passphrase, encrypted_passphrase_verifier, verifier_iv,
            failed_attempts, expires_at
     FROM slips WHERE id = ?1`,
  )
    .bind(id)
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
      await env.DB.prepare('DELETE FROM slips WHERE id = ?1').bind(id).run()
    }
    slipNotFound()
  }

  if (row.requires_passphrase === 1) {
    const body = await readBody<BurnBody>(event).catch(() => ({}))
    const submitted = body?.passphraseVerifier

    if (typeof submitted !== 'string' || !submitted) {
      throw createError({ statusCode: 401, statusMessage: 'Unauthorized' })
    }

    if (
      !row.encrypted_passphrase_verifier ||
      !row.verifier_iv ||
      !(await verifyPassphraseVerifier(
        submitted,
        row.encrypted_passphrase_verifier,
        row.verifier_iv,
        id,
        env.SERVER_PEPPER,
      ))
    ) {
      const nextAttempts = row.failed_attempts + 1
      if (nextAttempts >= MAX_FAILED_ATTEMPTS) {
        await env.DB.prepare('DELETE FROM slips WHERE id = ?1').bind(id).run()
        throw createError({ statusCode: 410, statusMessage: 'Gone' })
      }
      await env.DB.prepare(
        'UPDATE slips SET failed_attempts = ?1 WHERE id = ?2',
      )
        .bind(nextAttempts, id)
        .run()
      throw createError({ statusCode: 401, statusMessage: 'Unauthorized' })
    }
  }

  const deleted = await env.DB.prepare(
    `DELETE FROM slips WHERE id = ?1 AND expires_at > ?2
     RETURNING encrypted_payload, client_iv, server_iv, kdf_salt`,
  )
    .bind(id, now)
    .first<{
      encrypted_payload: string
      client_iv: string
      server_iv: string
      kdf_salt: string
    }>()

  if (!deleted) {
    slipNotFound()
  }

  const clientCipher = await envelopeDecryptPayload(
    deleted.encrypted_payload,
    deleted.server_iv,
    id,
    env.SERVER_PEPPER,
  )

  return {
    ciphertext: bytesToBase64Url(clientCipher),
    clientIv: deleted.client_iv,
    kdfSalt: deleted.kdf_salt,
  }
})