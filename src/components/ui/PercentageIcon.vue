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
import {
  IconPercentage0,
  IconPercentage10,
  IconPercentage20,
  IconPercentage30,
  IconPercentage40,
  IconPercentage50,
  IconPercentage60,
  IconPercentage70,
  IconPercentage80,
  IconPercentage90,
  IconPercentage100,
} from '@tabler/icons-vue'

// Prop for the state percentage
defineProps({
  percent: {
    type: Number,
    required: true,
  },
})

// Function to return proper icon based on percentage
const getIconComponent = (percent) => {
  if (percent <= 1) return IconPercentage0
  else if (percent <= 14) return IconPercentage10
  else if (percent <= 24) return IconPercentage20
  else if (percent <= 34) return IconPercentage30
  else if (percent <= 44) return IconPercentage40
  else if (percent <= 55) return IconPercentage50
  else if (percent <= 65) return IconPercentage60
  else if (percent <= 76) return IconPercentage70
  else if (percent <= 86) return IconPercentage80
  else if (percent <= 97) return IconPercentage90
  else return IconPercentage100
}
</script>

<template>
  <component :is="getIconComponent(percent)" />
</template>
