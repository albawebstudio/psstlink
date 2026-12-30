import { burnSlipRecord } from '../../../utils/burnSlipRecord'
import {
  assertValidSlipId,
  getCloudflareEnv,
  slipNotFound,
} from '../../../utils/slips'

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
      slipNotFound()
  }
}

export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, 'id')
  if (!id) {
    slipNotFound()
  }
  assertValidSlipId(id)

  const env = getCloudflareEnv(event)
  const body = await readBody<BurnBody>(event).catch(() => ({}))
  const result = await burnSlipRecord(env, id, body?.passphraseVerifier)

  if (!result.ok) {
    mapBurnFailure(result.reason)
  }

  return {
    ciphertext: result.ciphertext,
    clientIv: result.clientIv,
    kdfSalt: result.kdfSalt,
  }
})