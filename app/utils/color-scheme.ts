export type ColorSchemePreference = 'light' | 'dark' | 'system'

export const COLOR_SCHEME_STORAGE_KEY = 'psstlink-color-scheme'

const PREFERENCES: ColorSchemePreference[] = ['light', 'dark', 'system']

export function isColorSchemePreference(value: string): value is ColorSchemePreference {
  return (PREFERENCES as string[]).includes(value)
}

export function resolveColorScheme(
  preference: ColorSchemePreference,
  systemPrefersDark: boolean,
): 'light' | 'dark' {
  if (preference === 'system') {
    return systemPrefersDark ? 'dark' : 'light'
  }
  return preference
}

/** Explicit override when the user taps light/dark (system stays the default). */
export function toggledColorSchemePreference(
  resolved: 'light' | 'dark',
): Exclude<ColorSchemePreference, 'system'> {
  return resolved === 'dark' ? 'light' : 'dark'
}

export function colorSchemePreferenceLabel(preference: ColorSchemePreference): string {
  switch (preference) {
    case 'light':
      return 'Light'
    case 'dark':
      return 'Dark'
    case 'system':
      return 'System'
  }
}