<script setup lang="ts">
import { useHead } from '@unhead/vue'
import { useRoute } from 'vue-router'
import { computed } from 'vue'

// Adjust base URL for your deployment
const baseUrl = 'https://example.com'

const route = useRoute()
const canonicalUrl = computed(() => `${baseUrl}${route.fullPath}`)

useHead({
  link: [
    {
      rel: 'canonical',
      href: canonicalUrl.value,
    },
  ],
})
</script>

<template>
  <!-- This component only injects head tags -->
  <div style="display: none"></div>
</template>
