import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const repoRoot = resolve(import.meta.dirname, '..')

function readRepoFile(relativePath: string): string {
  return readFileSync(resolve(repoRoot, relativePath), 'utf8')
}
import {
  COLOR_SCHEME_STORAGE_KEY,
  colorSchemePreferenceLabel,
  isColorSchemePreference,
  resolveColorScheme,
  toggledColorSchemePreference,
} from '../app/utils/color-scheme'

describe('color-scheme utils', () => {
  it('uses a stable localStorage key', () => {
    expect(COLOR_SCHEME_STORAGE_KEY).toBe('psstlink-color-scheme')
  })

  it('validates preferences', () => {
    expect(isColorSchemePreference('light')).toBe(true)
    expect(isColorSchemePreference('dark')).toBe(true)
    expect(isColorSchemePreference('system')).toBe(true)
    expect(isColorSchemePreference('sepia')).toBe(false)
  })

  it('resolves explicit and system preferences', () => {
    expect(resolveColorScheme('light', false)).toBe('light')
    expect(resolveColorScheme('light', true)).toBe('light')
    expect(resolveColorScheme('dark', false)).toBe('dark')
    expect(resolveColorScheme('system', true)).toBe('dark')
    expect(resolveColorScheme('system', false)).toBe('light')
  })

  it('toggles explicit preference from the active appearance', () => {
    expect(toggledColorSchemePreference('light')).toBe('dark')
    expect(toggledColorSchemePreference('dark')).toBe('light')
  })

  it('labels preferences for UI', () => {
    expect(colorSchemePreferenceLabel('system')).toBe('System')
  })
})

describe('BrandLogo assets', () => {
  it('documents dark logo filenames', () => {
    const layout = readRepoFile('app/components/BrandLogo.vue')
    expect(layout).toContain('/logo-dark.png')
    expect(layout).toContain('/logo-square-dark.png')
    expect(layout).toContain('dark:hidden')
    expect(layout).toContain('dark:block')
  })
})