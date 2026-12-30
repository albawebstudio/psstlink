import { pbkdf2 as noblePbkdf2 } from '@noble/hashes/pbkdf2.js'
import { sha256 } from '@noble/hashes/sha2.js'
import { PBKDF2_ITERATIONS } from './constants'

function isUnsupportedPbkdf2Iterations(error: unknown): boolean {
  const message =
    error instanceof Error
      ? error.message
      : typeof error === 'object' &&
          error !== null &&
          'message' in error
        ? String((error as { message: unknown }).message)
        : ''
  return /iteration counts above/i.test(message)
}

/** Pure-JS PBKDF2-HMAC-SHA256 (Workers, Node, browsers). */
export function pbkdf2Sha256Noble(
  password: Uint8Array,
  salt: Uint8Array,
  iterations: number,
  dkLenBytes: number,
): Uint8Array {
  return noblePbkdf2(sha256, password, salt, { c: iterations, dkLen: dkLenBytes })
}

async function pbkdf2Sha256Subtle(
  password: Uint8Array,
  salt: Uint8Array,
  iterations: number,
  dkLenBytes: number,
): Promise<Uint8Array> {
  const baseKey = await crypto.subtle.importKey(
    'raw',
    password,
    'PBKDF2',
    false,
    ['deriveBits'],
  )
  const bits = await crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      hash: 'SHA-256',
      salt,
      iterations,
    },
    baseKey,
    dkLenBytes * 8,
  )
  return new Uint8Array(bits)
}

/**
 * Derive key material with PBKDF2-HMAC-SHA256. Uses Web Crypto when allowed;
 * falls back to @noble/hashes when the runtime caps iterations (e.g. Cloudflare Workers at 100k).
 */
export async function pbkdf2Sha256(
  password: Uint8Array,
  salt: Uint8Array,
  iterations: number = PBKDF2_ITERATIONS,
  dkLenBytes: number,
): Promise<Uint8Array> {
  try {
    return await pbkdf2Sha256Subtle(password, salt, iterations, dkLenBytes)
  } catch (error) {
    if (!isUnsupportedPbkdf2Iterations(error)) {
      throw error
    }
    return pbkdf2Sha256Noble(password, salt, iterations, dkLenBytes)
  }
}