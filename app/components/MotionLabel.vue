<script setup lang="ts">
defineOptions({ inheritAttrs: false })

defineProps<{
  for?: string
}>()
</script>

<template>
  <label
    :for="for"
    class="mb-1.5 flex flex-col justify-end text-sm font-semibold leading-snug"
    v-bind="$attrs"
  >
    <slot />
  </label>
</template>