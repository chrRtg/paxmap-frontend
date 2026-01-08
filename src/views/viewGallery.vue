<script setup lang="ts">
import { ref, watch, onMounted } from 'vue'
import { useAsideStore } from '@/stores/aside'
import { useUserStore } from '@/stores/userstore'
import { useMapStore } from '@/stores/mapstore'
import { useRoute } from 'vue-router'
import { useHead } from '@unhead/vue'
import type { PdGalleryItem } from '@/interfaces/pdgallery'
import ViewDetailPanel from '@/components/gallery/ui/viewDetailPanel.vue'
import { compute } from 'compute-scroll-into-view'

const asideStore = useAsideStore()
const userStore = useUserStore()
const mapStore = useMapStore()
const route = useRoute()
const PdGalleryData = ref<PdGalleryItem[]>([])
const selectedGalleryItem = ref<PdGalleryItem | null>(null)
const showPanel = ref(false)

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

/**
 * load gallery images from the API
 * @param offset
 */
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

/**
 * Select a gallery item to show in detail panel
 * Auto-scroll only after the gallery width has shrunk to make room for the panel.
 */
function selectGalleryItem(item: PdGalleryItem, event: MouseEvent) {
  selectedGalleryItem.value = item
  showPanel.value = true

  const clickedElement = event.currentTarget as HTMLElement
  const galleryContainer = document.querySelector('#gallery > div') as HTMLElement
  if (!galleryContainer || !clickedElement) return

  const scrollToClicked = () => {
    const actions = compute(clickedElement, {
      scrollMode: 'if-needed',
      block: 'center',
      inline: 'nearest',
      boundary: galleryContainer,
    })
    const containerAction = actions.find((a) => a.el === galleryContainer)
    if (containerAction) {
      galleryContainer.scrollTo({
        top: containerAction.top,
        left: containerAction.left,
        behavior: 'smooth',
      })
    }
  }

  let didResize = false
  const ro = new ResizeObserver((entries) => {
    for (const entry of entries) {
      if (entry.target === galleryContainer) {
        didResize = true
        ro.disconnect()
        requestAnimationFrame(scrollToClicked)
      }
    }
  })

  ro.observe(galleryContainer)

  setTimeout(() => {
    if (!didResize) {
      ro.disconnect()
      requestAnimationFrame(scrollToClicked)
    }
  }, 300)
}

/**
 * Close the detail panel
 */
function closeDetailPanel() {
  // Start hiding panel with opacity fade
  showPanel.value = false
  // Clear selectedGalleryItem immediately to expand gallery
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
    <div id="gallery" class="flex flex-1 overflow-hidden relative">
      <!-- Gallery Section -->
      <div
        :class="selectedGalleryItem ? 'md:w-2/3 w-full' : 'w-full'"
        class="md:transition-none transition-all duration-300 px-4 mt-5 mr-1 overflow-y-auto scroll-smooth"
      >
        <div class="w-full p-2">
          <div class="gallery-grid">
            <!-- Iterates over PdGalleryData, rendering each PdGalleryItem in a div keyed by its id with the gallery-item class -->
            <div
              v-for="galleryitem in PdGalleryData"
              :key="galleryitem.id"
              class="gallery-item cursor-pointer flex flex-col gap-2"
              @click="selectGalleryItem(galleryitem, $event)"
            >
              <div class="gallery-image-wrapper">
                <img
                  :src="STORAGE_BASE_URL + galleryitem.path"
                  :alt="galleryitem.description || 'Gallery item'"
                />
              </div>
              <div class="gallery-caption pb-2">
                <ul class="flex flex-wrap gap-2 list-none p-0 m-0">
                  <li
                    v-for="category in galleryitem.categories"
                    :key="category.id"
                    class="text-white px-2 py-1 mt-1 rounded text-sm whitespace-nowrap"
                    :class="'gcbadge-' + category.slug"
                  >
                    {{ mapStore.mapGalleryCategories[category.slug].name }}
                  </li>
                  <li
                    class="text-white px-2 py-1 mt-1 rounded text-sm whitespace-nowrap gcbadge-cat"
                  >
                    <span class="text-neutral-400">{{
                      galleryitem.pdlocation.categorie.categorytype.name
                    }}</span
                    >&nbsp;
                    {{ galleryitem.pdlocation.categorie.name }}
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Image Detail Panel -->
      <transition name="slide">
        <ViewDetailPanel
          v-if="selectedGalleryItem && showPanel"
          :item="selectedGalleryItem!"
          :storage-base-url="STORAGE_BASE_URL"
          @close="closeDetailPanel"
        />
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
.gcbadge-cat {
  background-color: #333333;
}

.shadow-panel {
  box-shadow: 0 0 10px 9px rgba(255, 255, 255, 0.1);
}

.gallery-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
  gap: 1.5rem;
}

.gallery-image-wrapper {
  overflow: hidden;
  border-radius: 0.5rem;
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
  transition: transform 0.2s ease;
}

.gallery-image-wrapper:hover img {
  transform: scale(1.05);
}

.slide-enter-active {
  transition: all 0.2s ease;
}

.slide-leave-active {
  transition: opacity 0s;
}

.slide-enter-from {
  transform: translateX(100%);
  opacity: 0;
}

.slide-leave-to {
  opacity: 0;
}

#gallery > div {
  overscroll-behavior: contain;
}
</style>
