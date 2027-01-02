import { describe, expect, it } from 'vitest'
import {
  encryptSecretForUpload,
  generateLinkKey,
} from '../shared/crypto/client-crypto'

/**
 * Opt-in probe against production; skipped in CI unless RUN_PRODUCTION_PROBE=1.
 */
describe.skipIf(!process.env.RUN_PRODUCTION_PROBE)(
  'production /api/secrets',
  () => {
    it('creates a secret when D1 schema is present', async () => {
      const linkKey = generateLinkKey()
      const enc = await encryptSecretForUpload('probe-secret', linkKey)
      const res = await fetch('https://psstlink.com/api/secrets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ciphertext: enc.ciphertext,
          clientIv: enc.clientIv,
          kdfSalt: enc.kdfSalt,
          expiration: '1h',
        }),
      })
      const text = await res.text()
      expect(text, `HTTP ${res.status}: ${text}`).not.toContain('no such table')
      expect(res.status).toBe(200)
    })
  },
)