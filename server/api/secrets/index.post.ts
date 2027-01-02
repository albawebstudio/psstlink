import { createSecretRecord } from '../../utils/createSecretRecord'
import { getCloudflareEnv } from '../../utils/secrets'

interface CreateSecretBody {
  ciphertext?: string
  clientIv?: string
  kdfSalt?: string
  passphraseVerifier?: string
  expiration?: string
}

export default defineEventHandler(async (event) => {
  const body = await readBody<CreateSecretBody>(event)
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

  const requiresPassphrase =
    typeof passphraseVerifier === 'string' && passphraseVerifier.length > 0

  if (requiresPassphrase && typeof passphraseVerifier !== 'string') {
    throw createError({ statusCode: 400, statusMessage: 'Bad Request' })
  }

  const env = getCloudflareEnv(event)

  return createSecretRecord(env, {
    ciphertext,
    clientIv,
    kdfSalt,
    passphraseVerifier,
    expiration: body?.expiration,
  })
})