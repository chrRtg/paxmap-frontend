<script setup lang="ts">
import { ref, watch, onMounted } from 'vue'
import { useAsideStore } from '@/stores/aside'
import { useUserStore } from '@/stores/userstore'
import { useMapStore } from '@/stores/mapstore'
import { useRoute } from 'vue-router'
import { useHead } from '@unhead/vue'
import type { PdGalleryItem } from '@/interfaces/pdgallery'

const asideStore = useAsideStore()
const userStore = useUserStore()
const mapStore = useMapStore()
const route = useRoute()
const PdGalleryData = ref<PdGalleryItem[]>([])
const selectedGalleryItem = ref<PdGalleryItem | null>(null)

const STORAGE_BASE_URL = import.meta.env.VITE_MAPTILES_URL + 'storage/'

const pageTitle = 'PaxmaP Gallery - Gallery for Pax Dei MMO'
const pageDescription =
  'PaxmaP Gallery for Pax Dei MMO. User generated images of buildings, landmarks, sights and points of interest in Merrie, Kerys, Inis Gallia, Lyonesse, and Ancien.'
useHead({
  title: pageTitle,
  htmlAttrs: {
    lang: userStore.getLanguage,
  },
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

onMounted(async () => {
  asideStore.setHasNoAside()
  if (mapStore.mapDataLoaded) {
    const data = await loadGalleryImages()
    PdGalleryData.value = (data || []) as PdGalleryItem[]
  }
})

// wait until the basic data has been loaded from the api
watch(
  () => mapStore.mapDataLoaded,
  async () => {
    const data = await loadGalleryImages()
    PdGalleryData.value = (data || []) as PdGalleryItem[]
  },
)

async function loadGalleryImages(offset: number = 0): Promise<PdGalleryItem[] | null> {
  try {
    const response = await fetch(`${import.meta.env.VITE_API_URL}pdgallery?offset=${offset}`, {
      method: 'GET',
      headers: {
        Accept: 'application/json',
      },
    })

    if (!response.ok) {
      if (response.status === 404) {
        console.warn('PdGallery List not found')
        return null
      }
      throw new Error(`Failed to fetch PdGallery list: ${response.status}`)
    }

    if (!response.headers.get('content-type')?.includes('application/json')) {
      throw new Error('Invalid response format')
    }
    const data = (await response.json()) as PdGalleryItem[]
    return data
  } catch (error) {
    if (error instanceof TypeError) {
      console.error('Network error:', error)
    } else if (error instanceof SyntaxError) {
      console.error('JSON parse error:', error)
    } else {
      console.error('Fetch error:', error)
    }
    return null
  }
}

function selectGalleryItem(item: PdGalleryItem) {
  selectedGalleryItem.value = item
}

function closeDetailPanel() {
  selectedGalleryItem.value = null
}
</script>

<template>
  <div class="bg-neutral-800 h-screen flex flex-col">
    <h1>Gallery View</h1>
    <div id="top-row" class="sticky top-0 z-40 bg-primary-900 flex items-center gap-2 px-4 py-3">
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
    </div>
    <div class="flex flex-1 overflow-hidden">
      <!-- Gallery Section -->
      <div
        :class="selectedGalleryItem ? 'w-2/3' : 'w-full'"
        class="transition-all duration-300 pr-4 overflow-y-auto"
      >
        <div class="w-full p-4">
          <div class="gallery-grid">
            <!-- Iterates over PdGalleryData, rendering each PdGalleryItem in a div keyed by its id with the gallery-item class -->
            <div
              v-for="galleryitem in PdGalleryData"
              :key="galleryitem.id"
              class="gallery-item cursor-pointer"
              @click="selectGalleryItem(galleryitem)"
            >
              <div class="gallery-image-wrapper">
                <img
                  :src="STORAGE_BASE_URL + galleryitem.path"
                  :alt="galleryitem.description || 'Gallery item'"
                />
              </div>
              <div class="gallery-caption">
                <ul class="flex flex-wrap gap-2 list-none p-0 m-0">
                  <li
                    v-for="category in galleryitem.categories"
                    :key="category.id"
                    class="text-white px-2 py-1 rounded text-xs whitespace-nowrap"
                    :class="'gcbadge-' + category.slug"
                  >
                    {{ mapStore.mapGalleryCategories[category.slug].name }}
                  </li>
                </ul>
                {{ galleryitem.pdserver.name }}
                <span class="text-neutral-400">({{ galleryitem.pdserver.region }})</span><br />
                User: {{ galleryitem.user.name }}
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Image Detail Panel -->
      <transition name="slide">
        <div
          v-if="selectedGalleryItem"
          class="w-1/3 min-w-80 bg-neutral-900 border-l border-neutral-700 overflow-y-auto my-5 mx-5 max-h-[calc(100%-5rem)]"
        >
          <div class="p-6">
            <button
              @click="closeDetailPanel"
              class="mb-4 px-3 py-1 bg-red-600 text-white rounded hover:bg-red-700"
            >
              Close
            </button>

            <img
              :src="STORAGE_BASE_URL + selectedGalleryItem.path"
              :alt="selectedGalleryItem.description || 'Gallery item'"
              class="w-full rounded-lg mb-4"
            />

            <div class="space-y-4">
              <div>
                <h2 class="text-xl font-bold text-white mb-2">Categories</h2>
                <ul class="flex flex-wrap gap-2 list-none p-0 m-0">
                  <li
                    v-for="category in selectedGalleryItem.categories"
                    :key="category.id"
                    class="text-white px-2 py-1 rounded text-xs whitespace-nowrap"
                    :class="'gcbadge-' + category.slug"
                  >
                    {{ mapStore.mapGalleryCategories[category.slug].name }}
                  </li>
                </ul>
              </div>

              <div>
                <h3 class="text-lg font-semibold text-white">Location</h3>
                <p class="text-neutral-300">
                  {{ selectedGalleryItem.pdserver.name }}
                </p>
                <p class="text-neutral-400 text-sm">({{ selectedGalleryItem.pdserver.region }})</p>
              </div>

              <div>
                <h3 class="text-lg font-semibold text-white">User</h3>
                <p class="text-neutral-300">{{ selectedGalleryItem.user.name }}</p>
              </div>

              <div>
                <h3 class="text-lg font-semibold text-white">Description</h3>
                <p class="text-neutral-300">{{ selectedGalleryItem.description }}</p>
                <p>
                  sjfl asjdhflasjhdflkjasdöfl ajsdö lfjasödlfkj asöldkfjasöldkjföasldjfölsakjdf
                  ölkasjdfölkasjdföl jasdöflkjas öldfkrjLKDRJ oweijdÜ OASDJRÄlakjsdäLAKJS
                  DÖlakjsdlAKSJD ÖLKasjdölKASJD LkajsdfLAÖKJSFD aljfdASJHDLAksjf lfdsjksalkd
                  faÖLSKDJ alksdj AÖLKSDJ aölksdj ÖALKSJD ÖLAKSJDsjfl asjdhflasjhdflkjasdöfl ajsdö
                  lfjasödlfkj asöldkfjasöldkjföasldjfölsakjdf ölkasjdfölkasjdföl jasdöflkjas
                  öldfkrjLKDRJ oweijdÜ OASDJRÄlakjsdäLAKJS DÖlakjsdlAKSJD ÖLKasjdölKASJD
                  LkajsdfLAÖKJSFD aljfdASJHDLAksjf lfdsjksalkd faÖLSKDJ alksdj AÖLKSDJ aölksdj
                  ÖALKSJD ÖLAKSJD dj AÖLKSDJ aölksdj ÖALKSJD ÖLAKSJDsjfl asjdhflasjhdflkjasdöfl
                  ajsdö lfjasödlfkj asöldkfjasöldkjföasldjfölsakjdf ölkasjdfölkasjdföl jasdöflkjas
                  öldfkrjLKDRJ oweijdÜ OASDJRÄlakjsdäLAKJS DÖlakjsdlAKSJD ÖLKasjdölKASJD
                  LkajsdfLAÖKJSFD aljfdASJHDLAksjf lfdsjksalkd faÖLSKDJ alksdj AÖLKSDJ aölksdj
                  ÖALKSJD ÖLAKSJD
                </p>
              </div>
            </div>
          </div>
        </div>
      </transition>
    </div>
  </div>
</template>

<style scoped>
.gcbadge-architecture {
  background-color: #45527a;
}
.gcbadge-clan {
  background-color: #7a538a;
}
.gcbadge-combat {
  background-color: #da5358;
}
.gcbadge-nature {
  background-color: #00721e;
}
.gcbadge-other {
  background-color: #666666;
}

.gallery-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
  gap: 1.5rem;
}

.gallery-item {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.gallery-image-wrapper {
  overflow: hidden;
  border-radius: 1rem;
  transition: box-shadow 0.3s ease;
  cursor: pointer;
}

.gallery-image-wrapper:hover {
  box-shadow: 0 2px 12px 0 rgba(221, 117, 30, 0.3);
}

.gallery-item img {
  width: 100%;
  height: 250px;
  object-fit: cover;
  display: block;
  object-position: center;
  transition: transform 0.3s ease;
}

.gallery-image-wrapper:hover img {
  transform: scale(1.05);
}

.gallery-caption {
  padding: 0.5rem 0;
  font-size: 0.9rem;
  color: var(--color-neutral-200);
}

.slide-enter-active,
.slide-leave-active {
  transition: all 0.3s ease;
}

.slide-enter-from,
.slide-leave-to {
  transform: translateX(100%);
  opacity: 0;
}
</style>
