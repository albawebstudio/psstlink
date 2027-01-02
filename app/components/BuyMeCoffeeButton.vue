<script setup lang="ts">
const BMC = {
  text: 'Buy me a coffee',
  slug: 'albawebstudio',
  color: '#fdc000',
  emoji: '☕',
  font: 'Bree',
  fontColor: '#000000',
  outlineColor: '#000000',
  coffeeColor: '#ffffff',
} as const

const SCRIPT_SRC =
  'https://cdnjs.buymeacoffee.com/1.0.0/button.prod.min.js'

declare global {
  interface Window {
    bmcBtnWidget?: (
      text: string,
      slug: string,
      color: string,
      emoji: string,
      font: string,
      fontColor?: string,
      outlineColor?: string,
      coffeeColor?: string,
    ) => string
  }
}

const root = ref<HTMLElement | null>(null)
let loadPromise: Promise<void> | null = null

/**
 * BMC’s embed uses document.writeln on parse, so dynamically injected script
 * tags never render. Load the library once, then call bmcBtnWidget() ourselves.
 */
function loadBmcScript(): Promise<void> {
  if (!import.meta.client) return Promise.resolve()
  if (window.bmcBtnWidget) return Promise.resolve()
  if (loadPromise) return loadPromise

  loadPromise = new Promise((resolve, reject) => {
    const existing = document.querySelector(
      'script[data-psstlink-bmc-loader="true"]',
    ) as HTMLScriptElement | null
    if (existing) {
      if (window.bmcBtnWidget) {
        resolve()
        return
      }
      existing.addEventListener('load', () => resolve(), { once: true })
      existing.addEventListener(
        'error',
        () => reject(new Error('Buy Me a Coffee script failed to load')),
        { once: true },
      )
      return
    }

    const script = document.createElement('script')
    script.type = 'text/javascript'
    script.src = SCRIPT_SRC
    script.dataset.psstlinkBmcLoader = 'true'
    script.onload = () => resolve()
    script.onerror = () =>
      reject(new Error('Buy Me a Coffee script failed to load'))
    document.head.appendChild(script)
  })

  return loadPromise
}

async function mountWidget(el: HTMLElement) {
  if (el.dataset.bmcMounted === 'true') return

  await loadBmcScript()
  const render = window.bmcBtnWidget
  if (!render) return

  el.innerHTML = render(
    BMC.text,
    BMC.slug,
    BMC.color,
    BMC.emoji,
    BMC.font,
    BMC.fontColor,
    BMC.outlineColor,
    BMC.coffeeColor,
  )
  el.dataset.bmcMounted = 'true'
}

watch(
  root,
  (el) => {
    if (el) void mountWidget(el)
  },
  { flush: 'post' },
)
</script>

<template>
  <div
    ref="root"
    class="bmc-footer flex justify-center sm:justify-start"
  />
</template>
