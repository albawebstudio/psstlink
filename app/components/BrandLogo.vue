<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    variant?: 'horizontal' | 'square'
    alt?: string
    width?: number
    height?: number
    decorative?: boolean
    imgClass?: string
  }>(),
  {
    variant: 'horizontal',
    alt: 'PsstLink — one-time secret sharing',
    decorative: false,
    imgClass: '',
  },
)

const preset = computed(() =>
  props.variant === 'square'
    ? {
        light: '/logo-square.png',
        dark: '/logo-square-dark.png',
        defaultWidth: 56,
        defaultHeight: 56,
      }
    : {
        light: '/logo.png',
        dark: '/logo-dark.png',
        defaultWidth: 186,
        defaultHeight: 48,
      },
)

const w = computed(() => props.width ?? preset.value.defaultWidth)
const h = computed(() => props.height ?? preset.value.defaultHeight)
const altText = computed(() => (props.decorative ? '' : props.alt))
</script>

<template>
  <span class="inline-flex shrink-0">
    <img
      :src="preset.light"
      :alt="altText"
      :width="w"
      :height="h"
      :class="['block dark:hidden', imgClass]"
      :aria-hidden="decorative ? true : undefined"
    >
    <img
      :src="preset.dark"
      :alt="altText"
      :width="w"
      :height="h"
      :class="['hidden dark:block', imgClass]"
      :aria-hidden="decorative ? true : undefined"
    >
  </span>
</template>