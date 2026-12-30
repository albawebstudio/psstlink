<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    /** `banner` = horizontal leader; `sidebar` = vertical skyscraper rail */
    variant?: 'banner' | 'sidebar'
    /** Override the default slot from runtime config */
    adSlot?: string
  }>(),
  { variant: 'banner' },
)

declare global {
  interface Window {
    adsbygoogle?: Record<string, unknown>[]
  }
}

const config = useRuntimeConfig()
const adsenseEnabled = useAdsenseEnabled()

const adClient = computed(() => config.public.adsenseClient as string)
const resolvedSlot = computed(
  () =>
    props.adSlot ||
    (props.variant === 'sidebar'
      ? (config.public.adsenseSlotSidebar as string)
      : (config.public.adsenseSlotBanner as string)),
)

const isLive = computed(
  () =>
    Boolean(adClient.value?.startsWith('ca-pub-')) &&
    Boolean(resolvedSlot.value),
)

const insRef = ref<HTMLElement | null>(null)
const adPushed = ref(false)

onMounted(async () => {
  if (!isLive.value || adPushed.value) return

  await loadAdsenseScript(adClient.value)

  if (insRef.value) {
    try {
      window.adsbygoogle = window.adsbygoogle || []
      window.adsbygoogle.push({})
      adPushed.value = true
    } catch {
      // Ad blockers or CSP may prevent insertion
    }
  }
})

let scriptPromise: Promise<void> | null = null

function loadAdsenseScript(client: string): Promise<void> {
  if (!import.meta.client) return Promise.resolve()
  if (document.querySelector('script[data-adsense="true"]')) {
    return scriptPromise ?? Promise.resolve()
  }
  scriptPromise = new Promise((resolve, reject) => {
    const script = document.createElement('script')
    script.async = true
    script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(client)}`
    script.crossOrigin = 'anonymous'
    script.dataset.adsense = 'true'
    script.onload = () => resolve()
    script.onerror = () => reject(new Error('AdSense script failed to load'))
    document.head.appendChild(script)
  })
  return scriptPromise
}

const sizeClass = computed(() =>
  props.variant === 'sidebar'
    ? 'min-h-[600px] w-[160px]'
    : 'min-h-[100px] w-full max-w-[728px]',
)
</script>

<template>
  <aside
    v-if="adsenseEnabled"
    class="flex shrink-0 flex-col items-center"
    :aria-label="isLive ? 'Advertisement' : 'Advertisement placeholder'"
  >
    <p class="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-ink-muted/80">
      Ad
    </p>
    <div
      class="overflow-hidden rounded-xl border-2 border-dashed border-ink/20 bg-ink/[0.03]"
      :class="sizeClass"
    >
      <ins
        v-if="isLive"
        ref="insRef"
        class="adsbygoogle block h-full w-full"
        :style="{ display: 'block' }"
        :data-ad-client="adClient"
        :data-ad-slot="resolvedSlot"
        :data-ad-format="variant === 'sidebar' ? 'vertical' : 'horizontal'"
        data-full-width-responsive="true"
      />
      <div
        v-else
        class="flex h-full w-full flex-col items-center justify-center gap-1 px-3 py-6 text-center"
      >
        <span class="text-xs font-semibold text-ink-muted">Google AdSense</span>
        <span class="text-[11px] leading-snug text-ink-muted/90">
          Set
          <code class="rounded bg-canvas px-1 font-mono text-[10px]">NUXT_PUBLIC_ADSENSE_CLIENT</code>
          and slot env vars to go live.
        </span>
        <span class="mt-1 text-[10px] text-ink-muted/70">
          {{ variant === 'sidebar' ? '160×600' : '728×90' }} (responsive)
        </span>
      </div>
    </div>
  </aside>
</template>