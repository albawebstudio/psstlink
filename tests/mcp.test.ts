import { describe, expect, it } from 'vitest'
import { generateStrongPassword } from '../server/mcp/generate-password'
import { buildPsstShareUrl, parsePsstLinkInput } from '../server/mcp/psstlink-url'

describe('parsePsstLinkInput', () => {
  it('parses slip id alone', () => {
    expect(parsePsstLinkInput('V9xK2mQp8LnR4tWz')).toEqual({
      slipId: 'V9xK2mQp8LnR4tWz',
    })
  })

  it('parses full URL with fragment', () => {
    expect(
      parsePsstLinkInput(
        'https://psstlink.com/s/AbCdEfGhIjKlMnOp#linkKeyBase64url',
      ),
    ).toEqual({
      slipId: 'AbCdEfGhIjKlMnOp',
      linkKey: 'linkKeyBase64url',
    })
  })

  it('rejects invalid input', () => {
    expect(parsePsstLinkInput('')).toBeNull()
    expect(parsePsstLinkInput('https://example.com/nope')).toBeNull()
    expect(parsePsstLinkInput('short')).toBeNull()
  })
})

describe('buildPsstShareUrl', () => {
  it('builds canonical share URLs', () => {
    expect(buildPsstShareUrl('https://psstlink.com', 'slipId1234567890', 'key')).toBe(
      'https://psstlink.com/s/slipId1234567890#key',
    )
    expect(buildPsstShareUrl('https://psstlink.com/', 'slipId1234567890', 'key')).toBe(
      'https://psstlink.com/s/slipId1234567890#key',
    )
  })
})

describe('generateStrongPassword', () => {
  it('meets length bounds and character classes', () => {
    const pw = generateStrongPassword({ length: 24, includeSymbols: true })
    expect(pw.length).toBe(24)
    expect(/[a-z]/.test(pw)).toBe(true)
    expect(/[A-Z]/.test(pw)).toBe(true)
    expect(/[0-9]/.test(pw)).toBe(true)
    expect(/[!@#$%^&*()\-_=+[\]{}.,?]/.test(pw)).toBe(true)
  })

  it('clamps short requests to minimum length', () => {
    expect(generateStrongPassword({ length: 4 }).length).toBe(12)
  })
})