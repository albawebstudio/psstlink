import { base64UrlToBytes } from '../../../shared/crypto/encoding'
import {
  envelopeEncryptPassphraseVerifier,
  envelopeEncryptPayload,
} from '../../utils/crypto'
import {
  DEFAULT_EXPIRATION,
  getCloudflareEnv,
  MAX_CIPHERTEXT_BYTES,
  newSlipId,
  nowUnix,
  parseExpirationPreset,
  SLIP_EXPIRATION_SECONDS,
} from '../../utils/slips'

interface CreateSlipBody {
  ciphertext?: string
  clientIv?: string
  kdfSalt?: string
  passphraseVerifier?: string
  expiration?: string
}

export default defineEventHandler(async (event) => {
  const body = await readBody<CreateSlipBody>(event)
  const { ciphertext, clientIv, kdfSalt, passphraseVerifier } = body ?? {}

  if (
    typeof ciphertext !== 'string' ||
    typeof clientIv !== 'string' ||
    typeof kdfSalt !== 'string' ||
    !ciphertext ||
    !clientIv ||
    !kdfSalt
  ) {
    throw createError({ statusCode: 400, statusMessage: 'Bad Request' })
  }

  let cipherBytes: Uint8Array
  try {
    cipherBytes = base64UrlToBytes(ciphertext)
  } catch {
    throw createError({ statusCode: 400, statusMessage: 'Bad Request' })
  }

  if (cipherBytes.length === 0 || cipherBytes.length > MAX_CIPHERTEXT_BYTES) {
    throw createError({ statusCode: 400, statusMessage: 'Bad Request' })
  }

  const preset = parseExpirationPreset(body?.expiration ?? DEFAULT_EXPIRATION)
  const ttl = SLIP_EXPIRATION_SECONDS[preset]
  const requiresPassphrase =
    typeof passphraseVerifier === 'string' && passphraseVerifier.length > 0

  if (requiresPassphrase && typeof passphraseVerifier !== 'string') {
    throw createError({ statusCode: 400, statusMessage: 'Bad Request' })
  }

  const env = getCloudflareEnv(event)
  const id = newSlipId()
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
    `INSERT INTO slips (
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
})