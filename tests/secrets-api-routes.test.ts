import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const repoRoot = resolve(import.meta.dirname, '..')

describe('secrets API routes', () => {
  const routes = [
    'server/api/secrets/index.post.ts',
    'server/api/secrets/[id]/meta.get.ts',
    'server/api/secrets/[id]/burn.post.ts',
  ]

  for (const route of routes) {
    it(`includes ${route}`, () => {
      expect(existsSync(resolve(repoRoot, route))).toBe(true)
    })
  }
})

describe('D1 migration for secrets', () => {
  it('defines the secrets table schema', () => {
    const migration = readFileSync(
      resolve(repoRoot, 'migrations/0001_init_secrets.sql'),
      'utf8',
    )
    expect(migration).toContain('CREATE TABLE IF NOT EXISTS secrets')
    expect(migration).toContain('idx_secrets_expires_at')
    expect(migration).not.toContain('slips')
  })
})