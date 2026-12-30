import { describe, expect, it } from 'vitest'
import { isAdsenseConfigured } from '../app/composables/useAdsenseEnabled'

describe('isAdsenseConfigured', () => {
  const client = 'ca-pub-123'
  const banner = '111'
  const sidebar = '222'

  it('is true when all three values are non-empty', () => {
    expect(isAdsenseConfigured(client, banner, sidebar)).toBe(true)
  })

  it('is false when any value is missing or whitespace', () => {
    expect(isAdsenseConfigured('', banner, sidebar)).toBe(false)
    expect(isAdsenseConfigured(client, '  ', sidebar)).toBe(false)
    expect(isAdsenseConfigured(client, banner, undefined)).toBe(false)
  })
})