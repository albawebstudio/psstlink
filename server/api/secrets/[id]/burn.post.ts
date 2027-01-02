import { burnSecretRecord } from '../../../utils/burnSecretRecord'
import {
  assertValidSecretId,
  getCloudflareEnv,
  secretNotFound,
} from '../../../utils/secrets'

interface BurnBody {
  passphraseVerifier?: string
}

function mapBurnFailure(reason: 'not_found' | 'expired' | 'unauthorized' | 'gone'): never {
  switch (reason) {
    case 'gone':
      throw createError({ statusCode: 410, statusMessage: 'Gone' })
    case 'unauthorized':
      throw createError({ statusCode: 401, statusMessage: 'Unauthorized' })
    case 'expired':
    case 'not_found':
    default:
      secretNotFound()
  }
}

export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, 'id')
  if (!id) {
    secretNotFound()
  }
  assertValidSecretId(id)

  const env = getCloudflareEnv(event)
  const body = await readBody<BurnBody>(event).catch(() => ({}))
  const result = await burnSecretRecord(env, id, body?.passphraseVerifier)

  if (!result.ok) {
    mapBurnFailure(result.reason)
  }

  return {
    ciphertext: result.ciphertext,
    clientIv: result.clientIv,
    kdfSalt: result.kdfSalt,
  }
})