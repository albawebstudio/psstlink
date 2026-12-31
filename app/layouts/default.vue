<script setup lang="ts">
const adsenseEnabled = useAdsenseEnabled()
</script>

<template>
  <div>
    <header class="border-b-2 border-ink/10 bg-canvas/95 backdrop-blur-sm">
      <div
        class="mx-auto flex max-w-6xl items-center gap-3 px-4 py-5 sm:px-6"
      >
        <NuxtLink
          to="/"
          class="group flex items-center gap-2 rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-flame"
        >
          <span
            class="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-electric text-lg shadow-[2px_2px_0_0_#16161D]"
            aria-hidden="true"
          >🤫</span>
          <span class="text-lg font-bold tracking-tight group-hover:text-indigo-electric">
            Psst<span class="text-flame">Link</span>
          </span>
        </NuxtLink>
        <nav class="ml-auto flex flex-wrap items-center justify-end gap-2">
          <NuxtLink
            to="/in-good-hands"
            class="rounded-lg border-2 border-transparent px-3 py-1.5 text-sm font-semibold text-ink-muted transition hover:border-ink/15 hover:bg-white hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-electric"
            active-class="!border-ink/20 !bg-white !text-ink"
          >
            In good hands?
          </NuxtLink>
          <NuxtLink
            to="/what-to-expect"
            class="rounded-lg border-2 border-transparent px-3 py-1.5 text-sm font-semibold text-ink-muted transition hover:border-ink/15 hover:bg-white hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-electric"
            active-class="!border-ink/20 !bg-white !text-ink"
          >
            What to expect
          </NuxtLink>
          <NuxtLink
            to="/connect"
            class="rounded-lg border-2 border-transparent px-3 py-1.5 text-sm font-semibold text-ink-muted transition hover:border-ink/15 hover:bg-white hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-electric"
            active-class="!border-ink/20 !bg-white !text-ink"
          >
            Connect AI
          </NuxtLink>
        </nav>
      </div>
    </header>

    <div class="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      <div
        class="flex flex-col items-center gap-8 lg:flex-row lg:items-start lg:justify-center lg:gap-12"
      >
        <main class="w-full min-w-0 max-w-xl flex-1 space-y-8 lg:flex-none">
          <div
            v-if="adsenseEnabled"
            class="flex justify-center lg:hidden"
          >
            <adsense-slot
              variant="banner"
              class="w-full"
            />
          </div>
          <slot />
        </main>

        <aside
          v-if="adsenseEnabled"
          class="hidden w-[160px] shrink-0 lg:block"
        >
          <div class="sticky top-8">
            <adsense-slot variant="sidebar" />
          </div>
        </aside>
      </div>
    </div>

    <footer
      class="mx-auto max-w-6xl px-4 pb-10 text-center text-sm text-ink-muted"
    >
      Psst — one view per link, then it’s gone. No accounts.
      <NuxtLink
        to="/in-good-hands"
        class="font-medium text-indigo-electric underline decoration-indigo-electric/30 underline-offset-2 hover:decoration-indigo-electric"
      >
        In good hands?
      </NuxtLink>
      · Ads keep the whispers free.
    </footer>
  </div>
</template>