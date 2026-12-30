/** True when all public AdSense env vars are set (non-empty after trim). */
export function isAdsenseConfigured(
  client: string | undefined,
  slotBanner: string | undefined,
  slotSidebar: string | undefined,
): boolean {
  const c = String(client ?? '').trim()
  const banner = String(slotBanner ?? '').trim()
  const sidebar = String(slotSidebar ?? '').trim()
  return Boolean(c && banner && sidebar)
}

export function useAdsenseEnabled() {
  const config = useRuntimeConfig()
  return computed(() =>
    isAdsenseConfigured(
      config.public.adsenseClient as string | undefined,
      config.public.adsenseSlotBanner as string | undefined,
      config.public.adsenseSlotSidebar as string | undefined,
    ),
  )
}