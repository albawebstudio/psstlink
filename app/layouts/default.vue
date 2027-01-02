<script setup lang="ts">
import BuyMeCoffeeButton from "~/components/BuyMeCoffeeButton.vue";

const adsenseEnabled = useAdsenseEnabled()
const route = useRoute()
const isInnerRoute = computed(() =>
  ['/in-good-hands', '/what-to-expect', '/connect', '/privacy', '/terms'].includes(route.path),
)
const footerYear = new Date().getFullYear()

const mobileNavOpen = ref(false)

watch(
  () => route.path,
  () => {
    mobileNavOpen.value = false
  },
)

function toggleMobileNav() {
  mobileNavOpen.value = !mobileNavOpen.value
}
</script>

<template>
  <div class="flex min-h-screen flex-col">
    <header class="sticky top-0 z-50 border-b-2 border-ink/10 bg-surface-muted/90 backdrop-blur-md">
      <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div class="flex items-center gap-4 py-4">
          <NuxtLink
            to="/"
            class="group flex shrink-0 items-center gap-3 rounded-xl transition group-hover:opacity-90 focus-ring"
          >
            <brand-logo
              img-class="h-11 w-auto sm:h-12"
            />
          </NuxtLink>
          <div class="ml-auto flex items-center justify-end gap-2 sm:gap-3">
            <nav
              class="hidden items-center gap-1 md:flex md:gap-2"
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
            <NuxtLink
              to="/"
              class="btn-primary order-1 shrink-0 px-4 py-2 text-sm md:order-3"
            >
              Share a Secret
            </NuxtLink>
            <theme-toggle class="order-2" />
            <button
              type="button"
              class="order-3 -mr-1 rounded-sm p-1.5 text-ink-muted transition hover:text-ink focus-ring md:hidden"
              :aria-expanded="mobileNavOpen"
              aria-controls="mobile-main-nav"
              :aria-label="mobileNavOpen ? 'Close menu' : 'Open menu'"
              @click="toggleMobileNav"
            >
              <svg
                v-if="!mobileNavOpen"
                class="h-6 w-6"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                aria-hidden="true"
              >
                <path d="M4 7h16M4 12h16M4 17h16" />
              </svg>
              <svg
                v-else
                class="h-6 w-6"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                aria-hidden="true"
              >
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </button>
          </div>
        </div>
        <div
          v-show="mobileNavOpen"
          id="mobile-main-nav"
          class="border-t border-ink/10 pb-4 pt-3 md:hidden"
        >
          <nav
            class="flex flex-col gap-1"
            aria-label="Main"
          >
            <NuxtLink
              to="/in-good-hands"
              class="nav-link px-3 py-2"
              active-class="nav-link-active"
              @click="mobileNavOpen = false"
            >
              In good hands?
            </NuxtLink>
            <NuxtLink
              to="/what-to-expect"
              class="nav-link px-3 py-2"
              active-class="nav-link-active"
              @click="mobileNavOpen = false"
            >
              What to expect
            </NuxtLink>
            <NuxtLink
              to="/connect"
              class="nav-link px-3 py-2"
              active-class="nav-link-active"
              @click="mobileNavOpen = false"
            >
              Connect AI
            </NuxtLink>
          </nav>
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
    <div class="mx-auto w-full max-w-7xl p-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      <div class="md:flex md:justify-between">
        <div class="mb-6 max-w-md md:mb-0">
          <NuxtLink
            to="/"
            class="inline-flex rounded-lg focus-ring"
          >
            <brand-logo img-class="h-28 w-auto" />
          </NuxtLink>
          <p class="mt-4 font-extrabold text-ink-muted">
            <span class="text-secondary-600 dark:text-secondary">Psst…</span> one link. One peek. No accounts, <span class="text-secondary-600 dark:text-secondary">no drama</span>.
          </p>
        </div>

        <div class="grid grid-cols-2 gap-8 sm:grid-cols-3 sm:gap-6">
          <div>
            <h2 class="mb-6 text-sm font-semibold uppercase text-ink">
              Resources
            </h2>
            <ul class="font-medium text-ink-muted">
              <li class="mb-4">
                <NuxtLink
                  to="/"
                  class="hover:text-ink hover:underline"
                >
                  Share a secret
                </NuxtLink>
              </li>
              <li class="mb-4">
                <NuxtLink
                  to="/what-to-expect"
                  class="hover:text-ink hover:underline"
                >
                  What to expect
                </NuxtLink>
              </li>
              <li class="mb-4">
                <NuxtLink
                  to="/in-good-hands"
                  class="hover:text-ink hover:underline"
                >
                  In good hands?
                </NuxtLink>
              </li>
              <li>
                <NuxtLink
                  to="/connect"
                  class="hover:text-ink hover:underline"
                >
                  Connect AI (MCP)
                </NuxtLink>
              </li>
            </ul>
          </div>

          <div>
            <h2 class="mb-6 text-sm font-semibold uppercase text-ink">
              Follow us
            </h2>
            <ul class="font-medium text-ink-muted">
              <li>
                <a
                  href="https://github.com/albawebstudio/psstlink"
                  class="hover:text-ink hover:underline"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  GitHub
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h2 class="mb-6 text-sm font-semibold uppercase text-ink">
              Legal
            </h2>
            <ul class="font-medium text-ink-muted">
              <li class="mb-4">
                <NuxtLink
                  to="/privacy"
                  class="hover:text-ink hover:underline"
                >
                  Privacy Policy
                </NuxtLink>
              </li>
              <li>
                <NuxtLink
                  to="/terms"
                  class="hover:text-ink hover:underline"
                >
                  Terms &amp; Conditions
                </NuxtLink>
              </li>
            </ul>
          </div>
        </div>
      </div>

      <hr class="my-6 border-ink/10 sm:mx-auto lg:my-8">

      <div
        class="flex flex-col items-center gap-4 sm:grid sm:grid-cols-[minmax(0,auto)_minmax(0,1fr)_minmax(0,auto)] sm:items-center sm:gap-6"
      >
        <buy-me-coffee-button />

        <p class="text-center text-sm text-ink-muted sm:text-left">
          © 2026 - {{ footerYear }} Alba Web Studio, LLC. PsstLink is proudly made in Minnesota by
          <NuxtLink
            to="https://albawebstudio.com"
            class="hover:text-ink hover:underline"
            target="_blank"
          >
            Alba Web Studio
          </NuxtLink>. That part’s no secret.
        </p>

        <div class="flex justify-center sm:justify-end">
          <a
            href="https://github.com/albawebstudio/psstlink"
            class="rounded-sm text-ink-muted hover:text-ink focus-ring"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="PsstLink on GitHub"
          >
            <svg
              class="h-5 w-5"
              aria-hidden="true"
              xmlns="http://www.w3.org/2000/svg"
              width="24"
              height="24"
              fill="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                fill-rule="evenodd"
                d="M12.006 2a9.847 9.847 0 0 0-6.484 2.44 10.32 10.32 0 0 0-3.393 6.17 10.48 10.48 0 0 0 1.317 6.955 10.045 10.045 0 0 0 5.4 4.418c.504.095.683-.223.683-.494 0-.245-.01-1.052-.014-1.908-2.78.62-3.366-1.21-3.366-1.21a2.711 2.711 0 0 0-1.11-1.5c-.907-.637.07-.621.07-.621.317.044.62.163.885.346.266.183.487.426.647.71.135.253.318.476.538.655a2.079 2.079 0 0 0 2.37.196c.045-.52.27-1.006.635-1.37-2.219-.259-4.554-1.138-4.554-5.07a4.022 4.022 0 0 1 1.031-2.75 3.77 3.77 0 0 1 .096-2.713s.839-.275 2.749 1.05a9.26 9.26 0 0 1 5.004 0c1.906-1.325 2.74-1.05 2.74-1.05.37.858.406 1.828.101 2.713a4.017 4.017 0 0 1 1.029 2.75c0 3.939-2.339 4.805-4.564 5.058a2.471 2.471 0 0 1 .679 1.897c0 1.372-.012 2.477-.012 2.814 0 .272.18.592.687.492a10.05 10.05 0 0 0 5.388-4.421 10.473 10.473 0 0 0 1.313-6.948 10.32 10.32 0 0 0-3.39-6.165A9.847 9.847 0 0 0 12.007 2Z"
                clip-rule="evenodd"
              />
            </svg>
          </a>
        </div>
      </div>
    </div>
  </footer>
  </div>
</template>
