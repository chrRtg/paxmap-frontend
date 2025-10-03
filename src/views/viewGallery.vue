<!-- eslint-disable vue/block-lang -->
<script setup>
import { onActivated } from 'vue'
import { useAsideStore } from '@/stores/aside'
import { useUserStore } from '@/stores/userstore'
import { useRoute } from 'vue-router'
import { useHead } from '@unhead/vue'

const asideStore = useAsideStore()
const userStore = useUserStore() // pinia store for user state management
const route = useRoute()

const pageTitle = 'PaxmaP Gallery - Gallery for Pax Dei MMO'
const pageDescription =
  'PaxmaP Gallery for Pax Dei MMO. User generated images of buildings, landmarks, sights and points of interest in Merrie, Kerys, Inis Gallia, Lyonesse, and Ancien.'
useHead({
  title: pageTitle,
  htmlAttrs: {
    lang: userStore.getLanguage, // <html lang="en"> (or whatever value is in lang)
  },
  meta: [
    { name: 'description', content: pageDescription },
    { property: 'og:type', content: 'website' },
    { property: 'og:title', content: pageTitle },
    { property: 'og:description', content: pageDescription },
    { property: 'og:image', content: `${window.location.origin}/paxmap-preview.png` },
    { property: 'og:image:height', content: '630' },
    { property: 'og:image:width', content: '1200' },
    { property: 'og:image:alt', content: pageTitle },
    { property: 'og:url', content: `${window.location.origin}${route.path}` },
    { name: 'twitter:title', content: pageTitle },
    { name: 'twitter:description', content: pageDescription },
    { name: 'twitter:image', content: `${window.location.origin}/paxmap-preview.png` },
    { name: 'twitter:image:alt', content: pageTitle },
    { name: 'twitter:image:width', content: '1200' },
    { name: 'twitter:image:height', content: '630' },
    { name: 'twitter:card', content: 'summary_large_image' },
  ],
})

onActivated(() => {
  asideStore.setHasNoAside()
})
</script>

<template>
  <div>
    <h1>Gallery View</h1>
    <button
      @click="asideStore.toggle()"
      class="px-4 py-2 bg-primary-500 text-white rounded hover:bg-primary-600"
    >
      Toggle Aside
    </button>
    <button
      @click="asideStore.setHasAside()"
      class="px-4 py-2 bg-primary-500 text-white rounded hover:bg-primary-600"
    >
      Has Aside
    </button>
    <button
      @click="asideStore.setHasNoAside()"
      class="px-4 py-2 bg-primary-500 text-white rounded hover:bg-primary-600"
    >
      NO Aside
    </button>
    <!-- Gallery content here -->
  </div>
</template>
