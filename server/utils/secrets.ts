import type { H3Event } from 'h3'
import type { PsstlinkEnv } from '../../types/cloudflare-env'
import { generateSecretId } from '../../shared/crypto/client-crypto'

export const SECRET_EXPIRATION_SECONDS = {
  '30m': 1800,
  '1h': 3600,
  '4h': 14400,
  '1d': 86400,
  '3d': 259200,
  '7d': 604800,
} as const

export type SecretExpirationPreset = keyof typeof SECRET_EXPIRATION_SECONDS

export const DEFAULT_EXPIRATION: SecretExpirationPreset = '1h'
export const MAX_CIPHERTEXT_BYTES = 64 * 1024

export function getCloudflareEnv(event: H3Event): PsstlinkEnv {
  const env = event.context.cloudflare?.env
  if (!env?.DB || !env.SERVER_PEPPER) {
    throw createError({
      statusCode: 503,
      statusMessage: 'Service Unavailable',
    })
  }
  return env
}

export function secretNotFound(): never {
  throw createError({
    statusCode: 404,
    statusMessage: 'Not Found',
  })
}

export function parseExpirationPreset(value: unknown): SecretExpirationPreset {
  if (typeof value !== 'string' || !(value in SECRET_EXPIRATION_SECONDS)) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Bad Request',
    })
  }
  return value as SecretExpirationPreset
}

export function assertValidSecretId(id: string): void {
  if (!/^[A-Za-z0-9_-]{16,32}$/.test(id)) {
    secretNotFound()
  }
}

export function newSecretId(): string {
  return generateSecretId()
}

export function nowUnix(): number {
  return Math.floor(Date.now() / 1000)
}