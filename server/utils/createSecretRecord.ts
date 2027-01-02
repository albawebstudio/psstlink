import { base64UrlToBytes } from '../../shared/crypto/encoding'
import type { PsstlinkEnv } from '../../types/cloudflare-env'
import {
  envelopeEncryptPassphraseVerifier,
  envelopeEncryptPayload,
} from './crypto'
import {
  DEFAULT_EXPIRATION,
  MAX_CIPHERTEXT_BYTES,
  newSecretId,
  nowUnix,
  parseExpirationPreset,
  SECRET_EXPIRATION_SECONDS,
  type SecretExpirationPreset,
} from './secrets'

export interface CreateSecretRecordInput {
  ciphertext: string
  clientIv: string
  kdfSalt: string
  passphraseVerifier?: string
  expiration?: SecretExpirationPreset | string
}

export async function createSecretRecord(
  env: PsstlinkEnv,
  input: CreateSecretRecordInput,
): Promise<{ id: string; expiresAt: number }> {
  const { ciphertext, clientIv, kdfSalt, passphraseVerifier } = input

  let cipherBytes: Uint8Array
  try {
    cipherBytes = base64UrlToBytes(ciphertext)
  } catch {
    throw createError({ statusCode: 400, statusMessage: 'Bad Request' })
  }

  if (cipherBytes.length === 0 || cipherBytes.length > MAX_CIPHERTEXT_BYTES) {
    throw createError({ statusCode: 400, statusMessage: 'Bad Request' })
  }

  const preset = parseExpirationPreset(input.expiration ?? DEFAULT_EXPIRATION)
  const ttl = SECRET_EXPIRATION_SECONDS[preset]
  const requiresPassphrase =
    typeof passphraseVerifier === 'string' && passphraseVerifier.length > 0

  const id = newSecretId()
  const createdAt = nowUnix()
  const expiresAt = createdAt + ttl

  const envelope = await envelopeEncryptPayload(cipherBytes, id, env.SERVER_PEPPER)

  let encryptedPassphraseVerifier: string | null = null
  let verifierIv: string | null = null

  if (requiresPassphrase) {
    const verifierEnvelope = await envelopeEncryptPassphraseVerifier(
      passphraseVerifier,
      id,
      env.SERVER_PEPPER,
    )
    encryptedPassphraseVerifier = verifierEnvelope.encryptedPassphraseVerifier
    verifierIv = verifierEnvelope.verifierIv
  }

  await env.DB.prepare(
    `INSERT INTO secrets (
      id, encrypted_payload, client_iv, server_iv, kdf_salt,
      requires_passphrase, encrypted_passphrase_verifier, verifier_iv,
      failed_attempts, created_at, expires_at
    ) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, 0, ?9, ?10)`,
  )
    .bind(
      id,
      envelope.encryptedPayload,
      clientIv,
      envelope.serverIv,
      kdfSalt,
      requiresPassphrase ? 1 : 0,
      encryptedPassphraseVerifier,
      verifierIv,
      createdAt,
      expiresAt,
    )
    .run()

  return { id, expiresAt }
}