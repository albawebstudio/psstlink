import {
  assertValidSlipId,
  getCloudflareEnv,
  nowUnix,
  slipNotFound,
} from '../../../utils/slips'

export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, 'id')
  if (!id) {
    slipNotFound()
  }
  assertValidSlipId(id)

  const env = getCloudflareEnv(event)
  const now = nowUnix()

  const row = await env.DB.prepare(
    'SELECT requires_passphrase, expires_at, kdf_salt FROM slips WHERE id = ?1',
  )
    .bind(id)
    .first<{
      requires_passphrase: number
      expires_at: number
      kdf_salt: string
    }>()

  if (!row) {
    slipNotFound()
  }

  if (row.expires_at <= now) {
    await env.DB.prepare('DELETE FROM slips WHERE id = ?1').bind(id).run()
    slipNotFound()
  }

  return {
    requiresPassphrase: row.requires_passphrase === 1,
    expiresAt: row.expires_at,
    kdfSalt: row.kdf_salt,
  }
})