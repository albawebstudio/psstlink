import { describe, expect, it } from 'vitest'
import { PBKDF2_ITERATIONS } from '../shared/crypto/constants'
import { utf8ToBytes } from '../shared/crypto/encoding'
import { pbkdf2Sha256, pbkdf2Sha256Noble } from '../shared/crypto/pbkdf2'

describe('pbkdf2Sha256', () => {
  it('matches noble output at full iteration count (Workers-compatible path)', async () => {
    const password = utf8ToBytes('link-key+passphrase')
    const salt = utf8ToBytes('domain-salt-bytes')

    const fromNoble = pbkdf2Sha256Noble(
      password,
      salt,
      PBKDF2_ITERATIONS,
      32,
    )
    const fromApi = await pbkdf2Sha256(
      password,
      salt,
      PBKDF2_ITERATIONS,
      32,
    )

    expect(fromApi).toEqual(fromNoble)
  })
})