import {
  applyResolvedColorScheme,
  readStoredColorSchemePreference,
  useColorScheme,
} from '~/composables/useColorScheme'
import { resolveColorScheme } from '~/utils/color-scheme'

export default defineNuxtPlugin(() => {
  const { preference, systemPrefersDark, syncDom } = useColorScheme()

  preference.value = readStoredColorSchemePreference()
  systemPrefersDark.value = window.matchMedia('(prefers-color-scheme: dark)').matches
  syncDom()

  const media = window.matchMedia('(prefers-color-scheme: dark)')
  media.addEventListener('change', (event) => {
    systemPrefersDark.value = event.matches
    if (preference.value === 'system') {
      applyResolvedColorScheme(
        resolveColorScheme('system', event.matches),
      )
    }
  })
})