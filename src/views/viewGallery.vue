<script setup lang="ts">
import { ref, watch, onMounted, onActivated, computed } from 'vue'
import { useAsideStore } from '@/stores/aside'
import { useUserStore } from '@/stores/userstore'
import { useMapStore } from '@/stores/mapstore'
import { useRoute } from 'vue-router'
import { useHead } from '@unhead/vue'
import ViewDetailPanel from '@/components/gallery/ui/viewDetailPanel.vue'
import GalleryVoteButtons from '@/components/gallery/ui/GalleryVoteButtons.vue'
import { compute } from 'compute-scroll-into-view'
import { boundary, onlyIfNeeded } from 'compute-scroll-into-view/middleware'
import { useI18n } from 'vue-i18n'
import { Icon } from '@iconify/vue'

import type { PdGalleryItem, PdGalleryAPIResponse } from '@/interfaces/pdgallery'

const asideStore = useAsideStore()
const userStore = useUserStore()
const mapStore = useMapStore()
const route = useRoute()
const { t } = useI18n()
const PdGalleryData = ref<PdGalleryItem[]>([])
const selectedGalleryItem = ref<PdGalleryItem | null>(null)
const showPanel = ref(false)

const STORAGE_BASE_URL = import.meta.env.VITE_MAPTILES_URL + 'storage/'

const pageTitle = t('gallery.title')
const pageDescription = t('gallery.desc')

useHead({
  title: pageTitle,
  htmlAttrs: {
    lang: userStore.getLanguage, // <html lang="en"> (or whatever value is in lang)
  },
  link: [
    {
      rel: 'canonical',
      href: `https://map.paxtools.info/${userStore.getLanguage}/gallery`,
    },
    {
      rel: 'alternate',
      hreflang: 'en-US',
      href: 'https://map.paxtools.info/en/gallery',
    },
    {
      rel: 'alternate',
      hreflang: 'de',
      href: 'https://map.paxtools.info/de/gallery',
    },
    {
      rel: 'alternate',
      hreflang: 'fr',
      href: 'https://map.paxtools.info/fr/gallery',
    },
    {
      rel: 'alternate',
      hreflang: 'es',
      href: 'https://map.paxtools.info/es/gallery',
    },
    {
      rel: 'alternate',
      hreflang: 'pl',
      href: 'https://map.paxtools.info/pl/gallery',
    },
  ],
  meta: [
    { name: 'description', content: pageDescription },
    { property: 'og:type', content: 'website' },
    { property: 'og:title', content: pageTitle },
    { property: 'og:description', content: pageDescription },
    { property: 'og:image', content: `${window.location.origin}/paxmap-gallery-preview.png` },
    { property: 'og:image:height', content: '630' },
    { property: 'og:image:width', content: '1200' },
    { property: 'og:image:alt', content: pageTitle },
    { property: 'og:url', content: `${window.location.origin}${route.path}` },
    { name: 'twitter:title', content: pageTitle },
    { name: 'twitter:description', content: pageDescription },
    { name: 'twitter:image', content: `${window.location.origin}/paxmap-gallery-preview.png` },
    { name: 'twitter:image:alt', content: pageTitle },
    { name: 'twitter:image:width', content: '1200' },
    { name: 'twitter:image:height', content: '630' },
    { name: 'twitter:card', content: 'summary_large_image' },
  ],
})

onMounted(async () => {
  initGallery()
})

onActivated(async () => {
  initGallery()
})

async function initGallery() {
  asideStore.setHasNoAside()
  if (mapStore.mapDataLoaded) {
    await loadGalleryImages()
  }
}

const apicnt = ref(0)
const apipos = ref(0)
const apioffset = ref(0)

// wait until the basic data has been loaded from the api
watch(
  () => mapStore.mapDataLoaded,
  async () => {
    await loadGalleryImages()
  },
)

const searchMode = ref('newest')
const filterCategory = ref<number | null>(null)

/**
 * Load gallery images from the API
 * @param append - whether to append to existing data or replace
 */
async function loadGalleryImages(append: boolean = false) {
  if (append) {
    apioffset.value++
  } else {
    apioffset.value = 0
    // Reset view state: close panel and scroll to top
    closeDetailPanel()
    const galleryContainer = document.querySelector('#gallery > div') as HTMLElement
    if (galleryContainer) {
      galleryContainer.scrollTop = 0
    }
  }

  const apiresponse = await loadGalleryImagesFromAPI(apioffset.value)
  const payload = apiresponse ? apiresponse.data : null
  const items = (payload || []) as PdGalleryItem[]

  apicnt.value = apiresponse ? apiresponse.cnt : 0
  apipos.value = apiresponse ? apiresponse.pos : 0

  if (append) {
    PdGalleryData.value.push(...items)
  } else {
    PdGalleryData.value = items
  }
}

/**
 * load gallery images from the API
 * @param offset
 * @returns PdGalleryAPIResponse | null
 */
async function loadGalleryImagesFromAPI(offset: number = 0): Promise<PdGalleryAPIResponse | null> {
  const apiUrl = `${import.meta.env.VITE_API_URL}pdgallery?offset=${offset}&searchmode=${searchMode.value}${
    filterCategory.value ? `&filterpiccategory=${filterCategory.value}` : ''
  }`
  try {
    const response = await fetch(`${apiUrl}`, {
      method: 'GET',
      headers: {
        Accept: 'application/json',
        Authorization: `Bearer ${userStore.atok}`, // if logged in, resolve the userID  on the backend
      },
    })

    if (!response.ok) {
      if (response.status === 404) {
        console.warn('PdGallery List API not found')
        return null
      }
      throw new Error(`Failed to fetch PdGallery list: ${response.status}`)
    }

    if (!response.headers.get('content-type')?.includes('application/json')) {
      throw new Error('Invalid response format on loading gallery images')
    }
    const data = (await response.json()) as PdGalleryAPIResponse
    return data
  } catch (error) {
    if (error instanceof TypeError) {
      console.error('Network error:', error)
    } else if (error instanceof SyntaxError) {
      console.error('JSON parse error on loading gallery images:', error)
    } else {
      console.error('Fetch error on loading gallery images:', error)
    }
    return null
  }
}

/**
 * Type guard to check if payload is a PdGalleryItem
 * @param payload
 */
function isPdGalleryItem(payload: unknown): payload is PdGalleryItem {
  return typeof payload === 'object' && payload !== null && 'id' in payload
}

function setSearchMode(mode: string) {
  searchMode.value = mode
  // always reset other filters
  filterCategory.value = null
  loadGalleryImages()
}

function setFilterPicCategory(piccatId: number | null) {
  if (filterCategory.value == piccatId) {
    filterCategory.value = null
  } else {
    filterCategory.value = piccatId
  }
  loadGalleryImages()
}

/**
 * Vote for an image
 * Updates PdGalleryData with the new vote counts
 * @param pdlocation_id
 * @param vote
 */
async function voteImage(pdlocation_id: number, vote: number): Promise<void> {
  if (vote !== 1 && vote !== -1) {
    console.warn('Invalid vote value:', vote)
    return
  }
  await voteImageImpl(pdlocation_id, vote)
}

/**
 * Internal implementation of vote for an image
 * @param pdlocation_id
 * @param vote
 */
async function voteImageImpl(pdlocation_id: number, vote: -1 | 1): Promise<void> {
  const apiresponse = await voteImageToAPI(pdlocation_id, vote)
  const payload = apiresponse?.data

  //console.log('voteImage payload:', payload)

  if (!isPdGalleryItem(payload)) {
    console.warn('No valid payload received from voteImageToAPI')
    return
  }

  const index = PdGalleryData.value.findIndex((item) => item.id === payload.id)
  if (index !== -1) {
    // use splice to keep Vue reactivity guarantees
    PdGalleryData.value.splice(index, 1, payload)
  }

  // if payload has the same id as selectedGalleryItem update it too
  if (selectedGalleryItem.value && selectedGalleryItem.value.id === payload.id) {
    selectedGalleryItem.value = payload
  }
}

/**
 * Vote for an image via API
 * @param pdlocation_id
 * @param vote
 */
async function voteImageToAPI(
  pdlocation_id: number,
  vote: -1 | 1,
): Promise<PdGalleryAPIResponse | null> {
  // Placeholder for voting logic

  try {
    const response = await fetch(
      `${import.meta.env.VITE_API_URL}pdgalleryvote/vote/${pdlocation_id}/${vote}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${userStore.atok}`,
          Accept: 'application/json',
        },
      },
    )

    if (!response.ok) {
      if (response.status === 404) {
        console.warn('PdGalleryVote API not found')
        return null
      }
      throw new Error(`Failed to fetch PdGalleryVote: ${response.status}`)
    }

    if (!response.headers.get('content-type')?.includes('application/json')) {
      throw new Error('Invalid response format on voting')
    }
    const data = (await response.json()) as PdGalleryAPIResponse
    return data
  } catch (error) {
    if (error instanceof TypeError) {
      console.error('Network error on voting:', error)
    } else if (error instanceof SyntaxError) {
      console.error('JSON parse error on voting:', error)
    } else {
      console.error('Fetch error:', error)
    }
    return null
  }
}

/**
 * Helper function to scroll an element into view within a container
 * @param element - The element to scroll to
 * @param container - The container to scroll
 */
function scrollElementIntoView(element: HTMLElement, container: HTMLElement) {
  const scrollToElement = () => {
    const actions = compute(element, {
      block: 'center',
      inline: 'nearest',
      middleware: [boundary(container), onlyIfNeeded()],
    })
    const containerAction = actions.find((a) => a.el === container)
    if (containerAction) {
      container.scrollTo({
        top: containerAction.top,
        left: containerAction.left,
        behavior: 'smooth',
      })
    }
  }
  requestAnimationFrame(scrollToElement)
}

/**
 * Scroll to the selected gallery item in the grid
 */
function scrollToSelectedItem() {
  if (!selectedGalleryItem.value) return

  const galleryContainer = document.querySelector('#gallery > div') as HTMLElement
  if (!galleryContainer) return

  const selectedElement = galleryContainer.querySelector(
    `[data-item-id="${selectedGalleryItem.value.id}"]`,
  ) as HTMLElement

  if (!selectedElement) return

  scrollElementIntoView(selectedElement, galleryContainer)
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

  let didResize = false
  const ro = new ResizeObserver((entries) => {
    for (const entry of entries) {
      if (entry.target === galleryContainer) {
        didResize = true
        ro.disconnect()
        scrollElementIntoView(clickedElement, galleryContainer)
      }
    }
  })

  ro.observe(galleryContainer)

  setTimeout(() => {
    if (!didResize) {
      ro.disconnect()
      scrollElementIntoView(clickedElement, galleryContainer)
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

/**
 * Navigate to previous gallery item
 */
function navigatePrev() {
  if (!selectedGalleryItem.value) return
  const currentIndex = PdGalleryData.value.findIndex(
    (item) => item.id === selectedGalleryItem.value!.id,
  )
  if (currentIndex > 0) {
    selectedGalleryItem.value = PdGalleryData.value[currentIndex - 1]
    scrollToSelectedItem()
  }
}

/**
 * Navigate to next gallery item
 */
function navigateNext() {
  if (!selectedGalleryItem.value) return
  const currentIndex = PdGalleryData.value.findIndex(
    (item) => item.id === selectedGalleryItem.value!.id,
  )
  if (currentIndex < PdGalleryData.value.length - 1) {
    selectedGalleryItem.value = PdGalleryData.value[currentIndex + 1]
    scrollToSelectedItem()
  }
}

/**
 * Check if previous item is available
 */
const hasPrev = computed(() => {
  if (!selectedGalleryItem.value) return false
  const currentIndex = PdGalleryData.value.findIndex(
    (item) => item.id === selectedGalleryItem.value!.id,
  )
  return currentIndex > 0
})

/**
 * Check if next item is available
 */
const hasNext = computed(() => {
  if (!selectedGalleryItem.value) return false
  const currentIndex = PdGalleryData.value.findIndex(
    (item) => item.id === selectedGalleryItem.value!.id,
  )
  return currentIndex < PdGalleryData.value.length - 1
})

// Use apicnt to determine if there are more items available
const hasMore = computed(() => PdGalleryData.value.length < apicnt.value)

/**
 * Load more images from the API and append to PdGalleryData
 */
async function loadMoreImages() {
  await loadGalleryImages(true)
}
</script>

<template>
  <div class="bg-neutral-800 flex flex-col">
    <div id="top-row" class="sticky top-0 z-40 bg-neutral-700 flex items-center gap-2 px-4 py-3">
      <button
        @click="setSearchMode('newest')"
        class="px-4 py-2 border-1 border-primary-500 hover:border-primary-700 text-white rounded hover:bg-primary-600"
        :class="` ${searchMode === 'newest' ? 'bg-primary-600' : ''}`"
      >
        Newest
      </button>
      <button
        @click="setSearchMode('highestrated')"
        class="mr-8 px-4 py-2 border-1 border-secondary-500 hover:border-secondary-700 text-white rounded hover:bg-secondary-600"
        :class="` ${searchMode === 'highestrated' ? 'bg-secondary-600' : ''}`"
      >
        Highest Rated
      </button>
      <button
        v-for="pgcat in mapStore.mapGalleryCategories"
        :key="pgcat.slug"
        @click="setFilterPicCategory(pgcat.id)"
        class="px-4 py-2 text-white rounded border-1"
        :class="`gcbutton-${pgcat.slug} ${pgcat.id === filterCategory ? 'active' : ''}`"
      >
        {{ pgcat.name }}
      </button>
    </div>
    <div id="gallery" class="flex flex-1 overflow-hidden relative">
      <!-- Gallery Section -->
      <div
        :class="selectedGalleryItem ? 'md:w-2/3 w-full' : 'w-full'"
        class="md:transition-none transition-all duration-300 px-4 mr-1 overflow-y-auto flex-1 min-h-0 h-[calc(100vh-9rem)]"
      >
        <div class="w-full pt-5 pb-15">
          <div class="gallery-grid">
            <!-- Iterates over PdGalleryData, rendering each PdGalleryItem in a div keyed by its id with the gallery-item class -->
            <div
              v-for="galleryitem in PdGalleryData"
              :key="galleryitem.id"
              :data-item-id="galleryitem.id"
              class="gallery-item cursor-pointer flex flex-col gap-2"
              @click="selectGalleryItem(galleryitem, $event)"
            >
              <div
                class="gallery-image-wrapper"
                :class="{ selected: selectedGalleryItem?.id === galleryitem.id }"
              >
                <img
                  :src="STORAGE_BASE_URL + galleryitem.path"
                  :alt="galleryitem.description || 'Gallery item'"
                />
              </div>
              <div class="gallery-caption pb-2">
                <div class="flex justify-between items-start gap-2">
                  <ul class="flex flex-wrap gap-2 list-none p-0 m-0 flex-1">
                    <li class="text-white px-2 py-1 mt-1 rounded text-sm gcbadge-cat">
                      <span class="text-neutral-400">{{
                        galleryitem.pdlocation.categorie.categorytype.name
                      }}</span
                      >&nbsp;
                      {{ galleryitem.pdlocation.categorie.name }}
                    </li>
                    <li
                      v-for="category in galleryitem.categories"
                      :key="category.id"
                      class="text-white px-2 py-1 mt-1 rounded text-sm"
                      :class="'gcbadge-' + category.slug"
                    >
                      {{ mapStore.mapGalleryCategories[category.slug].name }}
                    </li>
                    <li
                      v-if="galleryitem.description"
                      class="bg-neutral-600 text-white px-2 py-2 mt-1 rounded text-sm"
                    >
                      <Icon
                        icon="garden:speech-bubble-typing-stroke-12"
                        width="12"
                        height="12"
                        :aria-labelledby="t('gallery.has_description')"
                      />
                    </li>
                  </ul>
                  <GalleryVoteButtons :item="galleryitem" @vote="voteImage" />
                </div>
              </div>
            </div>
          </div>

          <!-- Show More button -->
          <div class="w-full flex justify-center mt-6" v-if="hasMore">
            <button
              @click="loadMoreImages"
              class="px-4 py-2 bg-primary-500 text-white rounded hover:bg-primary-600"
            >
              {{ $t('gallery.load_more') }}
            </button>
          </div>
        </div>
      </div>

      <!-- Image Detail Panel -->
      <transition name="slide">
        <ViewDetailPanel
          v-if="selectedGalleryItem && showPanel"
          :item="selectedGalleryItem!"
          :storage-base-url="STORAGE_BASE_URL"
          :has-prev="hasPrev"
          :has-next="hasNext"
          @close="closeDetailPanel"
          @prev="navigatePrev"
          @next="navigateNext"
          @vote="voteImage"
        />
      </transition>
    </div>
  </div>
</template>

<style>
.gcbadge-architecture {
  background-color: #566eb6;
}
.gcbutton-architecture {
  border-color: #566eb6;
}
.gcbutton-architecture:hover,
.gcbutton-architecture.active {
  background-color: #566eb6;
}
.gcbadge-clan {
  background-color: #7c217a;
}
.gcbutton-clan {
  border-color: #7c217a;
}
.gcbutton-clan:hover,
.gcbutton-clan.active {
  background-color: #7c217a;
}
.gcbadge-combat {
  background-color: #a24144;
}
.gcbutton-combat {
  border-color: #a24144;
}
.gcbutton-combat:hover,
.gcbutton-combat.active {
  background-color: #a24144;
}
.gcbadge-nature {
  background-color: #00721e;
}
.gcbutton-nature {
  border-color: #00721e;
}
.gcbutton-nature:hover,
.gcbutton-nature.active {
  background-color: #00721e;
}
.gcbadge-gathering {
  background-color: #9e8014;
}
.gcbutton-gathering {
  border-color: #9e8014;
}
.gcbutton-gathering:hover,
.gcbutton-gathering.active {
  background-color: #9e8014;
}
.gcbadge-other {
  background-color: #666666;
}
.gcbutton-other {
  border-color: #666666;
}
.gcbutton-other:hover,
.gcbutton-other.active {
  background-color: #666666;
}
.gcbadge-cat {
  background-color: #333333;
}
</style>

<style scoped>
.shadow-panel {
  box-shadow: 0 0 10px 9px rgba(255, 255, 255, 0.1);
}

.gallery-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(400px, 1fr));
  gap: 1.5rem;
}

.gallery-image-wrapper {
  overflow: hidden;
  border-radius: 0.5rem;
  transition: all 0.3s ease;
  cursor: pointer;
  border: 3px solid transparent;
}

.gallery-image-wrapper:hover,
.gallery-image-wrapper.selected {
  border-color: var(--color-secondary-700);
}
.gallery-image-wrapper.selected {
  box-shadow: 0 0 8px 7px rgba(255, 255, 255, 0.2);
  border-color: var(--color-secondary-600);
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
