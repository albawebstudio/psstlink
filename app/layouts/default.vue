<script setup lang="ts">
const adsenseEnabled = useAdsenseEnabled()
const route = useRoute()
const isInnerRoute = computed(() =>
  ['/in-good-hands', '/what-to-expect', '/connect'].includes(route.path),
)
</script>

<template>
  <div class="flex min-h-screen flex-col">
    <header class="sticky top-0 z-50 border-b-2 border-ink/10 bg-surface-muted/90 backdrop-blur-md">
      <div class="mx-auto flex max-w-7xl items-center gap-4 px-4 py-4 sm:px-6 lg:px-8">
        <NuxtLink
          to="/"
          class="group flex shrink-0 items-center gap-3 rounded-xl transition group-hover:opacity-90 focus-ring"
        >
          <brand-logo
            img-class="h-11 w-auto sm:h-12"
          />
        </NuxtLink>
        <div class="ml-auto flex flex-wrap items-center justify-end gap-2 sm:gap-3">
          <nav
            class="flex flex-wrap items-center justify-end gap-1 sm:gap-2"
            aria-label="Main"
          >
            <NuxtLink
              to="/in-good-hands"
              class="nav-link"
              active-class="nav-link-active"
            >
              In good hands?
            </NuxtLink>
            <NuxtLink
              to="/what-to-expect"
              class="nav-link"
              active-class="nav-link-active"
            >
              What to expect
            </NuxtLink>
            <NuxtLink
              to="/connect"
              class="nav-link"
              active-class="nav-link-active"
            >
              Connect AI
            </NuxtLink>
          </nav>
          <theme-toggle />
          <NuxtLink
            to="/"
            class="btn-primary shrink-0 px-4 py-2 text-sm"
          >
            Share a Secret
          </NuxtLink>
        </div>
      </div>
    </header>

    <div
      class="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-8 px-4 py-8 sm:px-6 sm:py-10 lg:flex-row lg:items-start lg:justify-center lg:gap-12 lg:px-8 lg:py-12"
    >
      <main
        class="w-full min-w-0 flex-1"
        :class="
          isInnerRoute
            ? 'mx-auto max-w-6xl lg:max-w-[min(100%,68rem)]'
            : ''
        "
      >
        <div
          v-if="adsenseEnabled"
          class="mb-8 flex justify-center lg:hidden"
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
        <div class="sticky top-24">
          <adsense-slot variant="sidebar" />
        </div>
      </aside>
    </div>

  <footer class="mt-auto border-t-2 border-ink/10 bg-surface-muted/50">
    <div class="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div class="flex flex-col items-center gap-6 text-center sm:flex-row sm:text-left">
        <brand-logo
          decorative
          :width="120"
          :height="31"
          img-class="h-7 w-auto opacity-90"
        />
        <p class="flex-1 text-sm text-ink-muted">
          Psst — one view per link, then it’s gone. No accounts.
          <NuxtLink
            to="/in-good-hands"
            class="link-accent"
          >
            In good hands?
          </NuxtLink>
          · Ads keep the whispers free.
          PsstLink is open source — use it, self-host it, or improve it on
          <a
            href="https://github.com/albawebstudio/psstlink"
            class="link-accent"
            target="_blank"
            rel="noopener noreferrer"
          >GitHub</a>.
        </p>
      </div>
    </div>
  </footer>
  </div>
</template>
