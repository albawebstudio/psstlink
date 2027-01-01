import {
  COLOR_SCHEME_STORAGE_KEY,
  isColorSchemePreference,
  resolveColorScheme,
  toggledColorSchemePreference,
  type ColorSchemePreference,
} from '~/utils/color-scheme'

export function readStoredColorSchemePreference(): ColorSchemePreference {
  if (!import.meta.client) return 'system'
  try {
    const raw = localStorage.getItem(COLOR_SCHEME_STORAGE_KEY)
    if (raw && isColorSchemePreference(raw)) return raw
  } catch {
    /* private mode / blocked storage */
  }
  return 'system'
}

export function applyResolvedColorScheme(resolved: 'light' | 'dark') {
  if (!import.meta.client) return
  const root = document.documentElement
  root.classList.toggle('dark', resolved === 'dark')
  root.style.colorScheme = resolved
}

export function useColorScheme() {
  const preference = useState<ColorSchemePreference>(
    'color-scheme-preference',
    () => 'system',
  )

  const systemPrefersDark = useState('color-scheme-system-dark', () => false)

  const resolved = computed(() =>
    resolveColorScheme(preference.value, systemPrefersDark.value),
  )

  function syncDom() {
    applyResolvedColorScheme(resolved.value)
  }

  function setPreference(next: ColorSchemePreference) {
    preference.value = next
    if (import.meta.client) {
      try {
        localStorage.setItem(COLOR_SCHEME_STORAGE_KEY, next)
      } catch {
        /* ignore */
      }
      syncDom()
    }
  }

  function togglePreference() {
    setPreference(toggledColorSchemePreference(resolved.value))
  }

  return {
    preference,
    systemPrefersDark,
    resolved,
    setPreference,
    togglePreference,
    syncDom,
  }
}