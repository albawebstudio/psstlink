<script setup lang="ts">
withDefaults(
  defineProps<{
    title: string
    tone?: 'default' | 'warn' | 'muted' | 'success'
  }>(),
  { tone: 'default' },
)

const toneClass: Record<string, string> = {
  default: 'border-ink bg-white',
  warn: 'border-flame bg-flame/5',
  muted: 'border-ink/30 bg-canvas',
  success: 'border-indigo-electric bg-indigo-electric/5',
}
</script>

<template>
  <div
    class="rounded-2xl border-2 p-6 shadow-[4px_4px_0_0_#16161D]"
    :class="toneClass[tone]"
  >
    <h1 class="text-xl font-bold">
      {{ title }}
    </h1>
    <div
      v-if="$slots.default"
      class="mt-2 text-ink-muted"
    >
      <slot />
    </div>
  </div>
</template>