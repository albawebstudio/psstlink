import { describe, expect, it } from 'vitest'
import {
  decryptSecretFromBurnResponse,
  encryptSecretForUpload,
  generateLinkKey,
} from '../shared/crypto/client-crypto'
import { bytesToBase64Url } from '../shared/crypto/encoding'
import {
  envelopeDecryptPayload,
  envelopeEncryptPayload,
  envelopeEncryptPassphraseVerifier,
  verifyPassphraseVerifier,
} from '../server/utils/crypto'
import {
  DEFAULT_EXPIRATION,
  MAX_CIPHERTEXT_BYTES,
  SECRET_EXPIRATION_SECONDS,
} from '../server/utils/secrets'

const TEST_PEPPER =
  '0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef'

describe('client crypto roundtrip', () => {
  it('encrypts and decrypts without passphrase', async () => {
    const linkKey = generateLinkKey()
    const plain = 'super-secret-api-key-12345'
  const enc = await encryptSecretForUpload(plain, linkKey)
    const dec = await decryptSecretFromBurnResponse(
      enc.ciphertext,
      enc.clientIv,
      enc.kdfSalt,
      linkKey,
    )
    expect(dec).toBe(plain)
  })

  it('encrypts and decrypts with passphrase', async () => {
    const linkKey = generateLinkKey()
    const plain = 'ssh-rsa AAAAB3...'
    const enc = await encryptSecretForUpload(plain, linkKey, 'hot-sauce')
    expect(enc.passphraseVerifier).toBeDefined()

    const dec = await decryptSecretFromBurnResponse(
      enc.ciphertext,
      enc.clientIv,
      enc.kdfSalt,
      linkKey,
      'hot-sauce',
    )
    expect(dec).toBe(plain)
  })

  it('fails decryption with wrong link key', async () => {
    const enc = await encryptSecretForUpload('x', generateLinkKey())
    await expect(
      decryptSecretFromBurnResponse(
        enc.ciphertext,
        enc.clientIv,
        enc.kdfSalt,
        generateLinkKey(),
      ),
    ).rejects.toThrow()
  })

  it('fails decryption with wrong passphrase', async () => {
    const linkKey = generateLinkKey()
    const enc = await encryptSecretForUpload('x', linkKey, 'correct')
    await expect(
      decryptSecretFromBurnResponse(
        enc.ciphertext,
        enc.clientIv,
        enc.kdfSalt,
        linkKey,
        'wrong',
      ),
    ).rejects.toThrow()
  })
})

describe('server envelope', () => {
  it('roundtrips payload with secret-bound AAD', async () => {
    const secretId = 'V9xK2mQp8LnR4tWz'
    const payload = new TextEncoder().encode('client-ciphertext-bytes')
    const wrapped = await envelopeEncryptPayload(
      payload,
      secretId,
      TEST_PEPPER,
    )
    const opened = await envelopeDecryptPayload(
      wrapped.encryptedPayload,
      wrapped.serverIv,
      secretId,
      TEST_PEPPER,
    )
    expect(opened).toEqual(payload)
  })

  it('fails when secret id does not match', async () => {
    const wrapped = await envelopeEncryptPayload(
      new Uint8Array([1, 2, 3]),
      'secret-a',
      TEST_PEPPER,
    )
    await expect(
      envelopeDecryptPayload(
        wrapped.encryptedPayload,
        wrapped.serverIv,
        'secret-b',
        TEST_PEPPER,
      ),
    ).rejects.toThrow()
  })
})

describe('passphrase verifier envelope', () => {
  it('accepts matching verifier and rejects mismatch', async () => {
    const secretId = 'AbCdEfGhIjKlMnOp'
    const verifier = '7fK9pL2mQ8xR4vN1wZ6bY3cT5hJ0dG8sA2eF4uM9iO1'
    const stored = await envelopeEncryptPassphraseVerifier(
      verifier,
      secretId,
      TEST_PEPPER,
    )
    const ok = await verifyPassphraseVerifier(
      verifier,
      stored.encryptedPassphraseVerifier,
      stored.verifierIv,
      secretId,
      TEST_PEPPER,
    )
    expect(ok).toBe(true)

    const wrongVerifier = bytesToBase64Url(crypto.getRandomValues(new Uint8Array(32)))
    const bad = await verifyPassphraseVerifier(
      wrongVerifier,
      stored.encryptedPassphraseVerifier,
      stored.verifierIv,
      secretId,
      TEST_PEPPER,
    )
    expect(bad).toBe(false)
  })
})

describe('TTL validation', () => {
  it('defines only the six allowed presets', () => {
    expect(Object.keys(SECRET_EXPIRATION_SECONDS).sort()).toEqual(
      ['1d', '1h', '30m', '3d', '4h', '7d'].sort(),
    )
    expect(SECRET_EXPIRATION_SECONDS['7d']).toBe(604_800)
    expect(DEFAULT_EXPIRATION).toBe('1h')
    expect(SECRET_EXPIRATION_SECONDS[DEFAULT_EXPIRATION]).toBe(3600)
  })

  it('caps ciphertext size at 64 KiB', () => {
    expect(MAX_CIPHERTEXT_BYTES).toBe(65536)
  })
})