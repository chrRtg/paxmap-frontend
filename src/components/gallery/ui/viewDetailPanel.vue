<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useMapStore } from '@/stores/mapstore'
import type { PdGalleryItem } from '@/interfaces/pdgallery'
import { Icon } from '@iconify/vue'
import { toast } from 'vue3-toastify'
import lightGallery from 'lightgallery'
import lgThumbnail from 'lightgallery/plugins/thumbnail'
import lgZoom from 'lightgallery/plugins/zoom'
import lgFullscreen from 'lightgallery/plugins/fullscreen'
import type { LightGallery } from 'lightgallery'
import i18n from '@/i18n'
import { escapeHtml } from '@/composables/useStringUtils'
import GalleryVoteButtons from '@/components/gallery/ui/GalleryVoteButtons.vue'

// Styles
import 'lightgallery/css/lightgallery.css'
import 'lightgallery/css/lg-thumbnail.css'
import 'lightgallery/css/lg-zoom.css'
import 'lightgallery/css/lg-fullscreen.css'

const mapStore = useMapStore()

const props = defineProps<{
  item: PdGalleryItem
  storageBaseUrl: string
  hasPrev: boolean
  hasNext: boolean
}>()

const emit = defineEmits<{
  (e: 'close'): void
  (e: 'prev'): void
  (e: 'next'): void
  (e: 'vote', id: number, vote: -1 | 1): void
}>()

let lg: LightGallery | null = null // LightGallery instance
const panelEl = ref(null)

onMounted(() => {
  // Initialize LightGallery when the panel is activated
  if (panelEl.value) {
    lg = lightGallery(panelEl.value, {
      dynamic: true,
      plugins: [lgThumbnail, lgZoom, lgFullscreen],
      speed: 400,
      fullScreen: true,
      download: false,
      share: false,
      addClass: 'pd-lg',
      licenseKey: '0000-0000-000-0000',
    })
  }
})

// const galleryEl = ref(panelEl)
// const lg: LightGallery | null = null // LightGallery instance

/**
 * Get the left position percentage for the location marker on the map
 * @param locationId
 */
function getLocationMarkerLeft(locationId: number): number {
  const locationData = mapStore.mapDataFlat[locationId] as { lon: number } | undefined
  if (locationData) {
    return (locationData.lon / 4096) * 100
  }
  return 50 // default to center
}

/**
 *  Get the top position percentage for the location marker on the map
 * @param locationId
 */
function getLocationMarkerTop(locationId: number): number {
  const locationData = mapStore.mapDataFlat[locationId] as { lat: number } | undefined
  if (locationData) {
    return (locationData.lat / 4096) * 100
  }
  return 50 // default to center
}

/**
 * Open the lightbox for the current location
 */
function openLightbox() {
  fetchLocationImages(props.item.pdlocation_id)
}

/**
 * Handle the response from fetching location images
 * Dynamically load images into LightGallery and open it
 * @param gallery_data
 */
function handleFetchLocationImagesResponse(gallery_data: PdGalleryItem[]) {
  // if gallery_data is empty, show a toast error
  if (gallery_data.length === 0) {
    toast.info('No images found for this location.', { autoClose: 5000 })
    return
  }
  // Prepare items for LightGallery
  const lgItems = gallery_data.map((item) => ({
    src: props.storageBaseUrl + item.path,
    thumb: props.storageBaseUrl + item.path,
    subHtml: `<span>${escapeHtml(props.item.pdlocation.categorie.name)} (${escapeHtml(props.item.pdlocation.categorie.categorytype.name)}) :: ${escapeHtml(props.item.pdlocation.map.name)} (${escapeHtml(props.item.pdserver.name)} - ${escapeHtml(props.item.pdserver.region)})</span>`,
  }))

  if (lgItems.length > 0) {
    // Open LightGallery with the fetched items
    if (lg) {
      lg.refresh(lgItems)
      lg.openGallery()
    } else {
      toast.error('LightGallery instance is not initialized.', { autoClose: 10000 })
    }
  } else {
    toast.error('Error preparing images for lightbox.', { autoClose: 10000 })
  }
}

/**
 * Fetch location images from the api
 * http://localhost:8008/api/pdgallery/<location_id>
 * @param {*} location_id
 */
async function fetchLocationImages(location_id: number) {
  try {
    const response = await fetch(`${import.meta.env.VITE_API_URL}pdgallery/${location_id}`)
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }
    const gallery_data = await response.json()
    handleFetchLocationImagesResponse(gallery_data.data)
  } catch (error) {
    console.error('Error fetching location images:', error)
    const message = error instanceof Error ? error.message : 'Unknown error'
    toast.error(i18n.global.t('gallery.toast.location_images_fetch_error', { msg: message }), {
      autoClose: 10000,
    })
  }
}

/**
 *  Get the URL for the 1024px map tile image for the given location ID
 * @param locationId
 */
function getMap1024Url(locationId: number): string | null {
  const locationData = mapStore.mapDataFlat[locationId] as { mapname: string } | undefined
  if (locationData) {
    return `${import.meta.env.VITE_MAPTILES_URL}map_tiles/1024/${locationData.mapname}.webp`
  }
  return null
}

/**
 * Handle vote from GalleryVoteButtons component
 */
function handleVote(id: number, vote: number) {
  emit('vote', id, vote as -1 | 1)
}
</script>

<template>
  <div
    ref="panelEl"
    class="md:relative md:w-1/3 fixed right-0 md:top-2 top-42 w-full max-w-md md:max-w-none min-w-80 bg-neutral-900 border-2 border-neutral-600 rounded-3xl my-3 mx-5 h-[calc(100vh-12rem)] md:h-[calc(100vh-11rem)] z-50 shadow-panel flex flex-col"
  >
    <div class="p-6 flex-shrink-0">
      <div class="panel-navigation flex items-center gap-3">
        <button
          type="button"
          class="text-gray-400 bg-neutral-600 hover:bg-neutral-700 hover:text-white rounded-lg text-sm p-1.5 inline-flex items-center disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-neutral-600 cursor-pointer"
          :disabled="!hasPrev"
          @click="emit('prev')"
          aria-label="$t('gallery.alt_previous')"
          title="$t('gallery.alt_previous')"
        >
          <Icon icon="material-symbols:chevron-left" width="24" height="24" />
        </button>
        <button
          type="button"
          class="text-gray-400 bg-neutral-600 hover:bg-neutral-700 hover:text-white rounded-lg text-sm p-1.5 inline-flex items-center disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-neutral-600 cursor-pointer"
          :disabled="!hasNext"
          @click="emit('next')"
          aria-label="$t('gallery.alt_next')"
          title="$t('gallery.alt_next')"
        >
          <Icon icon="material-symbols:chevron-right" width="24" height="24" />
        </button>

        <div class="flex-1"></div>

        <button
          type="button"
          class="ml-auto text-gray-400 bg-neutral-600 hover:bg-neutral-700 hover:text-white rounded-lg text-sm p-1.5 inline-flex items-center popup-close cursor-pointer"
          @click="emit('close')"
          aria-label="$t('gallery.panel_close')"
          title="$t('gallery.panel_close')"
        >
          <span class="px-2 text-gray-200">{{ $t('gallery.panel_close') }}</span>
          <Icon icon="material-symbols:close" width="24" height="24" />
        </button>
      </div>
    </div>

    <div id="panel-content" class="px-6 pb-6 overflow-y-auto flex-1 min-h-0">
      <img
        @click="openLightbox"
        :src="props.storageBaseUrl + props.item.path"
        :alt="props.item.description || 'Gallery item'"
        class="w-full rounded-lg mb-4 border-1 border-transparent hover:border-primary-500 cursor-zoom-in"
      />

      <div class="space-y-4">
        <div
          v-if="props.item.description"
          class="flex items-center gap-x-2 text-gray-200 text-normal"
        >
          <Icon
            icon="garden:speech-bubble-typing-stroke-12"
            class="w-4 h-4 flex-shrink-0 text-gray-200"
          />
          <span>
            {{ props.item.description }}
          </span>
        </div>

        <div class="flex justify-between items-start gap-2">
          <ul class="flex flex-wrap gap-2 list-none p-0 m-0 flex-1">
            <li
              v-for="category in props.item.categories"
              :key="category.id"
              class="text-white px-2 py-1 mt-1 rounded text-sm"
              :class="'gcbadge-' + category.slug"
            >
              {{ mapStore.mapGalleryCategories[category.slug].name }}
            </li>
            <li
              v-if="props.item.description"
              class="bg-neutral-600 text-white px-2 py-2 mt-1 rounded text-sm"
            >
              <Icon
                icon="garden:speech-bubble-typing-stroke-12"
                width="12"
                height="12"
                :aria-labelledby="i18n.global.t('gallery.has_description')"
              />
            </li>
          </ul>
          <GalleryVoteButtons :item="props.item" @vote="handleVote" />
        </div>

        <div class="pt-4">
          <div class="text-sm text-secondary-400">{{ $t('gallery.subtitle_location') }}</div>
          <h2 class="text-neutral-300 text-lg font-semibold">
            <span>{{ props.item.pdlocation.categorie.name }}</span>
            <span class="text-neutral-400 font-normal px-3">{{
              props.item.pdlocation.categorie.categorytype.name
            }}</span>
          </h2>
          <ul class="text-white text-lg">
            <li class="flex items-center gap-x-2 group">
              <Icon icon="fa:chevron-right" class="w-4 h-4 flex-shrink-0 text-gray-300" />
              <a
                @click="openLightbox"
                class="text-primary-500 hover:text-primary-300 hover:underline transition-colors cursor-pointer"
              >
                {{
                  $t('gallery.show_in_lightbox', {
                    count: props.item.pgimgcnt,
                  })
                }}</a
              >
            </li>
            <li class="flex items-center gap-x-2 group">
              <Icon icon="fa:chevron-right" class="w-4 h-4 flex-shrink-0 text-gray-300" />
              <a
                :href="`/map/${props.item.pdlocation_id}`"
                class="text-primary-500 hover:text-primary-300 hover:underline transition-colors cursor-pointer"
              >
                {{ $t('gallery.open_on_map') }}</a
              >
            </li>
          </ul>
        </div>
        <div class="pt-3">
          <div class="text-sm text-secondary-400">{{ $t('nav.map') }}</div>
          <h2 class="text-neutral-300 text-lg font-semibold">
            <span>{{ props.item.pdlocation.map.name }}</span>
            <span class="text-neutral-400 font-normal px-3"
              >{{ props.item.pdserver.name }} / {{ props.item.pdserver.region }}</span
            >
          </h2>
        </div>
        <div
          v-if="mapStore.mapDataFlat[props.item.pdlocation_id]"
          class="relative w-full group"
          style="aspect-ratio: 1 / 1"
        >
          <a :href="`/map/${props.item.pdlocation_id}`">
            <img
              :src="getMap1024Url(props.item.pdlocation_id) || ''"
              class="absolute inset-0 w-full h-full object-cover rounded-lg border-1 border-transparent hover:border-primary-500"
          /></a>
          <img
            src="data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 1536 1536'><path fill='%23112a93' d='M1024 768q0 106-75 181t-181 75t-181-75t-75-181t75-181t181-75t181 75t75 181M768 224q-148 0-273 73T297 495t-73 273t73 273t198 198t273 73t273-73t198-198t73-273t-73-273t-198-198t-273-73m768 544q0 209-103 385.5T1153.5 1433T768 1536t-385.5-103T103 1153.5T0 768t103-385.5T382.5 103T768 0t385.5 103T1433 382.5T1536 768' stroke-width='65' stroke='%231a43f4'/></svg>"
            width="24"
            height="24"
            class="absolute -translate-x-1/2 -translate-y-1/2 z-10 pointer-events-none transition-transform duration-200 ease-out group-hover:scale-120 origin-center"
            :style="{
              left: `${getLocationMarkerLeft(props.item.pdlocation_id)}%`,
              top: `${getLocationMarkerTop(props.item.pdlocation_id)}%`,
            }"
          />
        </div>
      </div>
    </div>

    <div class="panel-footer text-sm">&nbsp;</div>
  </div>
</template>

<style scoped>
.shadow-panel {
  box-shadow: 0 0 10px 9px rgba(255, 255, 255, 0.1);
}
</style>
