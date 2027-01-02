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
      class="input-field py-2.5 pl-3 pr-12"
    >
    <button
      type="button"
      class="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg px-2 py-1 text-xs font-semibold text-accent hover:underline focus-ring"
      :aria-pressed="visible"
      @click="visible = !visible"
    >
      {{ visible ? 'Hide' : 'Show' }}
    </button>
  </div>
</template>