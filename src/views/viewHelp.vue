<!-- eslint-disable vue/block-lang -->
<script setup>
import { onActivated, ref } from 'vue'
import { useAsideStore } from '@/stores/aside'
import { useUserStore } from '@/stores/userstore'
import { useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { useHead } from '@unhead/vue'

import HelpEn from '@/components/help/EnMap.vue'
import HelpDe from '@/components/help/DeMap.vue'
import HelpFr from '@/components/help/FrMap.vue'
import HelpEs from '@/components/help/EsMap.vue'
import HelpPl from '@/components/help/PlMap.vue'
import GalleryEn from '@/components/help/EnGallery.vue'
import GalleryDe from '@/components/help/DeGallery.vue'
import GalleryFr from '@/components/help/FrGallery.vue'
import GalleryEs from '@/components/help/EsGallery.vue'
import GalleryPl from '@/components/help/PlGallery.vue'
import AddImagesEn from '@/components/help/EnAddImages.vue'
import AddImagesDe from '@/components/help/DeAddImages.vue'
import AddImagesFr from '@/components/help/FrAddImages.vue'
import AddImagesEs from '@/components/help/EsAddImages.vue'
import AddImagesPl from '@/components/help/PlAddImages.vue'
const asideStore = useAsideStore()
const userStore = useUserStore() // pinia store for user state management
const route = useRoute()
const { t } = useI18n()

const currentTab = ref('images') // 'map' or 'gallery'

const pageTitle = t('pages.help.title')
const pageDescription = t('pages.help.desc')
useHead({
  title: pageTitle,
  htmlAttrs: {
    lang: userStore.getLanguage, // <html lang="en"> (or whatever value is in lang)
  },
  link: [
    {
      rel: 'canonical',
      href: `https://map.paxtools.info/${userStore.getLanguage}/help`,
    },
    {
      rel: 'alternate',
      hreflang: 'en-US',
      href: 'https://map.paxtools.info/en/help',
    },
    {
      rel: 'alternate',
      hreflang: 'de',
      href: 'https://map.paxtools.info/de/help',
    },
    {
      rel: 'alternate',
      hreflang: 'fr',
      href: 'https://map.paxtools.info/fr/help',
    },
    {
      rel: 'alternate',
      hreflang: 'es',
      href: 'https://map.paxtools.info/es/help',
    },
    {
      rel: 'alternate',
      hreflang: 'pl',
      href: 'https://map.paxtools.info/pl/help',
    },
  ],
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
  <!-- ## English Language -->
  <div v-if="userStore.getLanguage === 'en'" class="overflow-auto p-5">
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-8">
      <h2>PaxmaP - Help</h2>
      <p class="mb-3 text-lg">
        Explore the rich world of <strong>Pax Dei</strong> with PaxmaP – your essential interactive
        map. Discover minables, plants, animals, bridges, hidden backdoors, and other secrets across
        the regions of Merrie, Kerys, Inis Gallia, Lyonesse, and Ancien.
      </p>
    </div>

    <div class="flex border-b border-neutral-600 my-6">
      <button
        @click="currentTab = 'images'"
        :class="[
          'px-6 py-2 font-medium text-lg transition-colors border-b-2',
          currentTab === 'images'
            ? 'border-primary-500 text-primary-500'
            : 'border-transparent text-neutral-400 hover:text-white',
        ]"
      >
        Add Images
      </button>
      <button
        @click="currentTab = 'map'"
        :class="[
          'px-6 py-2 font-medium text-lg transition-colors border-b-2',
          currentTab === 'map'
            ? 'border-primary-500 text-primary-500'
            : 'border-transparent text-neutral-400 hover:text-white',
        ]"
      >
        Map
      </button>
      <button
        @click="currentTab = 'gallery'"
        :class="[
          'px-6 py-2 font-medium text-lg transition-colors border-b-2',
          currentTab === 'gallery'
            ? 'border-primary-500 text-primary-500'
            : 'border-transparent text-neutral-400 hover:text-white',
        ]"
      >
        Gallery
      </button>
    </div>

    <AddImagesEn v-if="currentTab === 'images'" />

    <!-- Map Help Content -->
    <HelpEn v-if="currentTab === 'map'" />

    <!-- Gallery Help Content -->
    <GalleryEn v-if="currentTab === 'gallery'" />
  </div>

  <!-- German Language -->
  <div v-if="userStore.getLanguage === 'de'" class="overflow-auto p-5">
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-8">
      <h2>PaxmaP - Hilfe</h2>
      <p class="mb-3 text-lg">
        Erkunde die vielfältige Welt von <strong>Pax Dei</strong> mit PaxmaP – deiner interaktiven
        Karte. Entdecke Ressourcen, Pflanzen, Tiere, Brücken, versteckte Zugänge und andere
        Geheimnisse in den Regionen Merrie, Kerys, Inis Gallia, Lyonesse und Ancien.
      </p>
    </div>

    <div class="flex border-b border-neutral-600 my-6">
      <button
        @click="currentTab = 'images'"
        :class="[
          'px-6 py-2 font-medium text-lg transition-colors border-b-2',
          currentTab === 'images'
            ? 'border-primary-500 text-primary-500'
            : 'border-transparent text-neutral-400 hover:text-white',
        ]"
      >
        Bilder hinzufügen
      </button>
      <button
        @click="currentTab = 'map'"
        :class="[
          'px-6 py-2 font-medium text-lg transition-colors border-b-2',
          currentTab === 'map'
            ? 'border-primary-500 text-primary-500'
            : 'border-transparent text-neutral-400 hover:text-white',
        ]"
      >
        Karte
      </button>
      <button
        @click="currentTab = 'gallery'"
        :class="[
          'px-6 py-2 font-medium text-lg transition-colors border-b-2',
          currentTab === 'gallery'
            ? 'border-primary-500 text-primary-500'
            : 'border-transparent text-neutral-400 hover:text-white',
        ]"
      >
        Galerie
      </button>
    </div>

    <AddImagesDe v-if="currentTab === 'images'" />

    <HelpDe v-if="currentTab === 'map'" />

    <GalleryDe v-if="currentTab === 'gallery'" />
  </div>

  <!-- French Language -->
  <div v-if="userStore.getLanguage === 'fr'" class="overflow-auto p-5">
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-8">
      <h2>PaxmaP - Aide</h2>
      <p class="mb-3 text-lg">
        Explorez le monde riche de <strong>Pax Dei</strong> avec PaxmaP – votre carte interactive
        essentielle. Découvrez les minerais, plantes, animaux, ponts, passages secrets et autres
        mystères dans les régions de Merrie, Kerys, Inis Gallia, Lyonesse et Ancien.
      </p>
    </div>

    <div class="flex border-b border-neutral-600 my-6">
      <button
        @click="currentTab = 'images'"
        :class="[
          'px-6 py-2 font-medium text-lg transition-colors border-b-2',
          currentTab === 'images'
            ? 'border-primary-500 text-primary-500'
            : 'border-transparent text-neutral-400 hover:text-white',
        ]"
      >
        Ajouter des images
      </button>
      <button
        @click="currentTab = 'map'"
        :class="[
          'px-6 py-2 font-medium text-lg transition-colors border-b-2',
          currentTab === 'map'
            ? 'border-primary-500 text-primary-500'
            : 'border-transparent text-neutral-400 hover:text-white',
        ]"
      >
        Carte
      </button>
      <button
        @click="currentTab = 'gallery'"
        :class="[
          'px-6 py-2 font-medium text-lg transition-colors border-b-2',
          currentTab === 'gallery'
            ? 'border-primary-500 text-primary-500'
            : 'border-transparent text-neutral-400 hover:text-white',
        ]"
      >
        Galerie
      </button>
    </div>

    <AddImagesFr v-if="currentTab === 'images'" />

    <HelpFr v-if="currentTab === 'map'" />

    <GalleryFr v-if="currentTab === 'gallery'" />
  </div>

  <!-- Spanish Language -->
  <div v-if="userStore.getLanguage === 'es'" class="overflow-auto p-5">
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-8">
      <h2>PaxmaP - Ayuda</h2>
      <p class="mb-3 text-lg">
        Explora el diverso mundo de <strong>Pax Dei</strong> con PaxmaP – tu mapa interactivo.
        Descubre recursos, plantas, animales, puentes, accesos ocultos y otros secretos en las
        regiones de Merrie, Kerys, Inis Gallia, Lyonesse y Ancien.
      </p>
    </div>

    <div class="flex border-b border-neutral-600 my-6">
      <button
        @click="currentTab = 'images'"
        :class="[
          'px-6 py-2 font-medium text-lg transition-colors border-b-2',
          currentTab === 'images'
            ? 'border-primary-500 text-primary-500'
            : 'border-transparent text-neutral-400 hover:text-white',
        ]"
      >
        Añadir imágenes
      </button>
      <button
        @click="currentTab = 'map'"
        :class="[
          'px-6 py-2 font-medium text-lg transition-colors border-b-2',
          currentTab === 'map'
            ? 'border-primary-500 text-primary-500'
            : 'border-transparent text-neutral-400 hover:text-white',
        ]"
      >
        Mapa
      </button>
      <button
        @click="currentTab = 'gallery'"
        :class="[
          'px-6 py-2 font-medium text-lg transition-colors border-b-2',
          currentTab === 'gallery'
            ? 'border-primary-500 text-primary-500'
            : 'border-transparent text-neutral-400 hover:text-white',
        ]"
      >
        Galería
      </button>
    </div>

    <AddImagesEs v-if="currentTab === 'images'" />

    <HelpEs v-if="currentTab === 'map'" />

    <GalleryEs v-if="currentTab === 'gallery'" />
  </div>

  <!-- Polish Language -->
  <div v-if="userStore.getLanguage === 'pl'" class="overflow-auto p-5">
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-8">
      <h2>PaxmaP - Pomoc</h2>
      <p class="mb-3 text-lg">
        Odkrywaj różnorodny świat <strong>Pax Dei</strong> z PaxmaP – twoją interaktywną mapą.
        Znajdź zasoby, rośliny, zwierzęta, mosty, ukryte przejścia i inne sekrety w regionach
        Merrie, Kerys, Inis Gallia, Lyonesse i Ancien.
      </p>
    </div>

    <div class="flex border-b border-neutral-600 my-6">
      <button
        @click="currentTab = 'images'"
        :class="[
          'px-6 py-2 font-medium text-lg transition-colors border-b-2',
          currentTab === 'images'
            ? 'border-primary-500 text-primary-500'
            : 'border-transparent text-neutral-400 hover:text-white',
        ]"
      >
        Dodaj obrazy
      </button>
      <button
        @click="currentTab = 'map'"
        :class="[
          'px-6 py-2 font-medium text-lg transition-colors border-b-2',
          currentTab === 'map'
            ? 'border-primary-500 text-primary-500'
            : 'border-transparent text-neutral-400 hover:text-white',
        ]"
      >
        Mapa
      </button>
      <button
        @click="currentTab = 'gallery'"
        :class="[
          'px-6 py-2 font-medium text-lg transition-colors border-b-2',
          currentTab === 'gallery'
            ? 'border-primary-500 text-primary-500'
            : 'border-transparent text-neutral-400 hover:text-white',
        ]"
      >
        Galeria
      </button>
    </div>

    <AddImagesPl v-if="currentTab === 'images'" />

    <HelpPl v-if="currentTab === 'map'" />

    <GalleryPl v-if="currentTab === 'gallery'" />
  </div>
</template>

<style lang="css" scoped>
h2 {
  font-size: 3rem;
  font-weight: bold;
  color: rgb(221, 117, 30);
}

:deep(h3),
h3 {
  font-size: 1.6rem;
  color: rgb(221, 117, 30);
}

:deep(strong),
strong {
  color: rgb(96, 52, 16);
}

:deep(ul),
ul {
  list-style-type: disc;
  margin-left: 2rem;
  margin-bottom: 1rem;
}
</style>
