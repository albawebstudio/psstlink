import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

describe('what-to-expect routes', () => {
  it('redirects /under-the-hood to /what-to-expect', () => {
    const config = readFileSync(
      resolve(import.meta.dirname, '../nuxt.config.ts'),
      'utf8',
    )
    expect(config).toContain("'/under-the-hood': { redirect: { to: '/what-to-expect'")
  })
})