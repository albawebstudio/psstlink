import {
  SERVER_ENVELOPE_INFO,
  SERVER_VERIFIER_INFO,
  VERIFIER_HASH_SALT_BYTES,
} from '../../shared/crypto/constants'
import {
  base64UrlToBytes,
  bytesToBase64Url,
  utf8ToBytes,
} from '../../shared/crypto/encoding'

const PEPPER_MIN_BYTES = 32

function pepperToBytes(pepper: string): Uint8Array {
  const trimmed = pepper.trim()
  if (/^[0-9a-fA-F]+$/.test(trimmed) && trimmed.length >= PEPPER_MIN_BYTES * 2) {
    const bytes = new Uint8Array(trimmed.length / 2)
    for (let i = 0; i < bytes.length; i++) {
      bytes[i] = parseInt(trimmed.slice(i * 2, i * 2 + 2), 16)
    }
    return bytes
  }
  return base64UrlToBytes(trimmed)
}

async function deriveServerAesKey(
  pepper: string,
  secretId: string,
  info: string,
): Promise<CryptoKey> {
  const pepperBytes = pepperToBytes(pepper)
  const secretIdBytes = utf8ToBytes(secretId)
  const infoBytes = utf8ToBytes(info)

  const baseKey = await crypto.subtle.importKey(
    'raw',
    pepperBytes,
    'HKDF',
    false,
    ['deriveKey'],
  )

  return crypto.subtle.deriveKey(
    {
      name: 'HKDF',
      hash: 'SHA-256',
      salt: secretIdBytes,
      info: infoBytes,
    },
    baseKey,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt'],
  )
}

function randomBytes(length: number): Uint8Array {
  const bytes = new Uint8Array(length)
  crypto.getRandomValues(bytes)
  return bytes
}

export function constantTimeEqual(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) {
    return false
  }
  let diff = 0
  for (let i = 0; i < a.length; i++) {
    diff |= a[i]! ^ b[i]!
  }
  return diff === 0
}

export interface EnvelopeEncryptResult {
  encryptedPayload: string
  serverIv: string
}

export async function envelopeEncryptPayload(
  clientCiphertext: Uint8Array,
  secretId: string,
  pepper: string,
): Promise<EnvelopeEncryptResult> {
  const key = await deriveServerAesKey(pepper, secretId, SERVER_ENVELOPE_INFO)
  const iv = randomBytes(12)
  const aad = utf8ToBytes(secretId)
  const cipherBuf = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv, additionalData: aad },
    key,
    clientCiphertext,
  )
  return {
    encryptedPayload: bytesToBase64Url(new Uint8Array(cipherBuf)),
    serverIv: bytesToBase64Url(iv),
  }
}

export async function envelopeDecryptPayload(
  encryptedPayload: string,
  serverIv: string,
  secretId: string,
  pepper: string,
): Promise<Uint8Array> {
  const key = await deriveServerAesKey(pepper, secretId, SERVER_ENVELOPE_INFO)
  const iv = base64UrlToBytes(serverIv)
  const cipherBytes = base64UrlToBytes(encryptedPayload)
  const aad = utf8ToBytes(secretId)
  const plainBuf = await crypto.subtle.decrypt(
    { name: 'AES-GCM', iv, additionalData: aad },
    key,
    cipherBytes,
  )
  return new Uint8Array(plainBuf)
}

export interface StoredVerifierResult {
  encryptedPassphraseVerifier: string
  verifierIv: string
}

export async function envelopeEncryptPassphraseVerifier(
  passphraseVerifierB64: string,
  secretId: string,
  pepper: string,
): Promise<StoredVerifierResult> {
  const verifierBytes = base64UrlToBytes(passphraseVerifierB64)
  const hashSalt = randomBytes(VERIFIER_HASH_SALT_BYTES)
  const digestBuf = await crypto.subtle.digest(
    'SHA-256',
    concatBytes(hashSalt, verifierBytes),
  )
  const digest = new Uint8Array(digestBuf)
  const payload = concatBytes(hashSalt, digest)

  const key = await deriveServerAesKey(pepper, secretId, SERVER_VERIFIER_INFO)
  const iv = randomBytes(12)
  const aad = utf8ToBytes(`${secretId}:verifier`)
  const cipherBuf = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv, additionalData: aad },
    key,
    payload,
  )

  return {
    encryptedPassphraseVerifier: bytesToBase64Url(new Uint8Array(cipherBuf)),
    verifierIv: bytesToBase64Url(iv),
  }
}

export async function verifyPassphraseVerifier(
  passphraseVerifierB64: string,
  encryptedPassphraseVerifier: string,
  verifierIv: string,
  secretId: string,
  pepper: string,
): Promise<boolean> {
  const key = await deriveServerAesKey(pepper, secretId, SERVER_VERIFIER_INFO)
  const iv = base64UrlToBytes(verifierIv)
  const cipherBytes = base64UrlToBytes(encryptedPassphraseVerifier)
  const aad = utf8ToBytes(`${secretId}:verifier`)

  let payload: Uint8Array
  try {
    const plainBuf = await crypto.subtle.decrypt(
      { name: 'AES-GCM', iv, additionalData: aad },
      key,
      cipherBytes,
    )
    payload = new Uint8Array(plainBuf)
  } catch {
    return false
  }

  if (payload.length !== VERIFIER_HASH_SALT_BYTES + 32) {
    return false
  }

  const storedSalt = payload.subarray(0, VERIFIER_HASH_SALT_BYTES)
  const storedHash = payload.subarray(VERIFIER_HASH_SALT_BYTES)
  const verifierBytes = base64UrlToBytes(passphraseVerifierB64)
  const digestBuf = await crypto.subtle.digest(
    'SHA-256',
    concatBytes(storedSalt, verifierBytes),
  )
  const computed = new Uint8Array(digestBuf)
  return constantTimeEqual(storedHash, computed)
}

function concatBytes(...parts: Uint8Array[]): Uint8Array {
  const total = parts.reduce((sum, p) => sum + p.length, 0)
  const out = new Uint8Array(total)
  let offset = 0
  for (const part of parts) {
    out.set(part, offset)
    offset += part.length
  }
  return out
}