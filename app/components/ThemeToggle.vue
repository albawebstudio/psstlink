<script setup lang="ts">
const { resolved, togglePreference } = useColorScheme()

const ariaLabel = computed(() =>
  resolved.value === 'dark'
    ? 'Switch to light theme'
    : 'Switch to dark theme',
)
</script>

<template>
  <button
    type="button"
    class="rounded-sm p-1.5 text-ink-muted opacity-80 transition hover:text-ink hover:opacity-100 focus-ring"
    :aria-label="ariaLabel"
    :title="ariaLabel"
    @click="togglePreference"
  >
    <!-- iOS-style appearance: circle with left semicircle filled (currentColor) -->
    <svg
      class="h-[1.125rem] w-[1.125rem]"
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <circle
        cx="12"
        cy="12"
        r="8.5"
        stroke="currentColor"
        stroke-width="1.75"
      />
      <path
        d="M12 3.5a8.5 8.5 0 0 0 0 17V3.5Z"
        fill="currentColor"
      />
    </svg>
  </button>
</template>