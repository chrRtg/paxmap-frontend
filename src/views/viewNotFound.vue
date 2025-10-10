<script setup lang="ts">
import { onActivated } from 'vue'
import { useUserStore } from '@/stores/userstore'
import { useAsideStore } from '@/stores/aside'
import { useHead } from '@unhead/vue'
import { useRoute } from 'vue-router'

const asideStore = useAsideStore()
const userStore = useUserStore()
const route = useRoute()

const pageTitle = 'PaxmaP - 404 Not Found'
const pageDescription =
  '404 Not Found - The page you are looking for does not exist. But you discovered a secret place...'
useHead({
  title: pageTitle,
  htmlAttrs: {
    lang: userStore.getLanguage, // <html lang="en"> (or whatever value is in lang)
  },
  link: [
    {
      rel: 'canonical',
      href: `https://map.paxtools.info/${userStore.getLanguage}/imprint`,
    },
  ],
  meta: [
    { name: 'description', content: pageDescription },
    { property: 'og:type', content: 'website' },
    { property: 'og:title', content: pageTitle },
    { property: 'og:description', content: pageDescription },
    { property: 'og:image', content: `${window.location.origin}/paxmap-preview.jpg` },
    { property: 'og:image:height', content: '630' },
    { property: 'og:image:width', content: '1200' },
    { property: 'og:image:alt', content: pageTitle },
    { property: 'og:url', content: `${window.location.origin}${route.path}` },
    { name: 'twitter:title', content: pageTitle },
    { name: 'twitter:description', content: pageDescription },
    { name: 'twitter:image', content: `${window.location.origin}/paxmap-preview.jpg` },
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
  <div class="flex items-center justify-center w-full min-h-[70vh] text-gray-900 my-12 px-4">
    <div class="flex flex-col items-center w-full gap-8">
      <h1 class="text-9xl md:text-16xl w-full select-none text-center font-black text-gray-400">
        404
      </h1>
      <p class="text-3xl font-semibold text-center">You have discovered a secret place</p>
      <p class="text-2xl md:px-12 text-center">
        Unfortunately, this is only a 404 page. You may have mistyped the address, or the page has
        been moved to another URL.
      </p>
      <div class="flex flex-row justify-between gap-8">
        <router-link
          :to="{ name: 'Map', params: { lang: userStore.getLanguage } }"
          class="flex justiy-center items-center px-5 py-2 text-xl rounded-md text-black border border-primary-500 hover:bg-primary-500 hover:text-white"
        >
          to the Map
        </router-link>
        <router-link
          :to="{ name: 'Help', params: { lang: userStore.getLanguage } }"
          class="flex justiy-center items-center px-5 py-2 text-xl rounded-md text-black border border-secondary-500 hover:bg-secondary-500 hover:text-white"
        >
          need Help?
        </router-link>
      </div>
    </div>
  </div>
</template>
