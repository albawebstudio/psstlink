<script setup lang="ts">
withDefaults(
  defineProps<{
    title: string
    tone?: 'default' | 'warn' | 'muted' | 'success'
  }>(),
  { tone: 'default' },
)

const toneClass: Record<string, string> = {
  default: 'border-primary-950/15 bg-surface',
  warn: 'border-secondary-600 bg-secondary-50',
  muted: 'border-primary-950/20 bg-surface-muted',
  success: 'border-accent bg-accent-soft/60',
}
</script>

<template>
  <div
    class="rounded-2xl border-2 p-6 shadow-brutal"
    :class="toneClass[tone]"
  >
    <h2 class="text-xl font-bold">
      {{ title }}
    </h2>
    <div
      v-if="$slots.default"
      class="mt-2 text-ink-muted"
    >
      <slot />
    </div>
  </div>
</template>