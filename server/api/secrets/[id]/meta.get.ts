import { fetchSecretMeta } from '../../../utils/secretMeta'
import {
  assertValidSecretId,
  getCloudflareEnv,
  secretNotFound,
} from '../../../utils/secrets'

export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, 'id')
  if (!id) {
    secretNotFound()
  }
  assertValidSecretId(id)

  const env = getCloudflareEnv(event)
  const meta = await fetchSecretMeta(env, id)

  if (!meta.ok) {
    secretNotFound()
  }

  return {
    requiresPassphrase: meta.requiresPassphrase,
    expiresAt: meta.expiresAt,
    kdfSalt: meta.kdfSalt,
  }
})