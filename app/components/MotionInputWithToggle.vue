<script setup lang="ts">
const model = defineModel<string>({ default: '' })
const visible = defineModel<boolean>('visible', { default: false })

defineProps<{
  id: string
}>()
</script>

<template>
  <div class="relative">
    <input
      :id="id"
      v-model="model"
      :type="visible ? 'text' : 'password'"
      autocomplete="new-password"
      class="w-full rounded-lg border-2 border-ink/20 bg-canvas py-2.5 pl-3 pr-12 outline-none focus:border-indigo-electric focus:ring-2 focus:ring-indigo-electric/30"
    >
    <button
      type="button"
      class="absolute right-2 top-1/2 -translate-y-1/2 rounded px-2 py-1 text-xs font-semibold text-indigo-electric hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-flame"
      :aria-pressed="visible"
      @click="visible = !visible"
    >
      {{ visible ? 'Hide' : 'Show' }}
    </button>
  </div>
</template>