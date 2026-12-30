import { fetchSlipMeta } from '../../../utils/slipMeta'
import {
  assertValidSlipId,
  getCloudflareEnv,
  slipNotFound,
} from '../../../utils/slips'

export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, 'id')
  if (!id) {
    slipNotFound()
  }
  assertValidSlipId(id)

  const env = getCloudflareEnv(event)
  const meta = await fetchSlipMeta(env, id)

  if (!meta.ok) {
    slipNotFound()
  }

  return {
    requiresPassphrase: meta.requiresPassphrase,
    expiresAt: meta.expiresAt,
    kdfSalt: meta.kdfSalt,
  }
})