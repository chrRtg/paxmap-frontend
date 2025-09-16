<!-- eslint-disable vue/block-lang -->
// eslint-disable-next-line vue/block-lang, vue/block-lang, vue/block-lang
<script setup>
/**
 * Circular Icon to show a percentage. For 0 a circle is shown, for 100 a filled circle.
 *
 * Usage:
 *  <PercentageIcon :percent="55" />
 *
 * for "percent" allowed values are between 0 and 100.
 * Feel free to use a reactive variable or const for the value
 *
 * Extended Usage with Styling
 *  <PercentageIcon
 *    :percent="data.percent"
 *    class="inline ml-4 size-5"
 *    color="var(--color-primary-600)"
 *  />
 */
import { computed } from 'vue'
import { Icon } from '@iconify/vue'

// Prop for the state percentage
const props = defineProps({
  percent: {
    type: Number,
    required: true,
  },
})

// Round percent to the nearest 10 (0, 10, 20, ..., 100)
const nearestStep = computed(() => Math.round(Math.min(Math.max(props.percent, 0), 100) / 10) * 10)

// Build icon name dynamically
const iconName = computed(() => `tabler:percentage-${nearestStep.value}`)
</script>

<template>
  <Icon :icon="iconName" />
</template>
