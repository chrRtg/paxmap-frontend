<script setup lang="ts">
import { Icon } from '@iconify/vue'
import { useMapStore } from '@/stores/mapstore'
import type { PdGalleryItem } from '@/interfaces/pdgallery'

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
}>()

/**
 * Get the left position percentage for the location marker on the map
 * @param locationId
 */
function getLocationMarkerLeft(locationId: number): number {
  const locationData = mapStore.mapDataFlat[locationId] as any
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
  const locationData = mapStore.mapDataFlat[locationId] as any
  if (locationData) {
    return (locationData.lat / 4096) * 100
  }
  return 50 // default to center
}

/**
 *  Get the URL for the 1024px map tile image for the given location ID
 * @param locationId
 */
function getMap1024Url(locationId: number): string | null {
  const locationData = mapStore.mapDataFlat[locationId] as any
  if (locationData) {
    return `${import.meta.env.VITE_MAPTILES_URL}map_tiles/1024/${locationData.mapname}.webp`
  }
  return null
}
</script>

<template>
  {{ console.log('Rendering ViewDetailPanel for item:', props.item) }}

  <div
    class="md:relative md:w-1/3 fixed right-0 md:top-2 top-42 w-full max-w-md md:max-w-none min-w-80 bg-neutral-900 border-2 border-neutral-600 rounded-3xl my-3 mx-5 h-[calc(100vh-12rem)] md:h-[calc(100vh-11rem)] z-50 shadow-panel flex flex-col"
  >
    <div class="p-6 flex-shrink-0">
      <div class="panel-navigation flex items-center gap-3">
        <button
          type="button"
          class="text-gray-400 bg-neutral-600 hover:bg-neutral-700 hover:text-white rounded-lg text-sm p-1.5 inline-flex items-center disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-neutral-600"
          :disabled="!hasPrev"
          @click="emit('prev')"
          aria-label="$t('gallery.alt_previous')"
          title="$t('gallery.alt_previous')"
        >
          <Icon icon="material-symbols:chevron-left" width="24" height="24" />
        </button>
        <button
          type="button"
          class="text-gray-400 bg-neutral-600 hover:bg-neutral-700 hover:text-white rounded-lg text-sm p-1.5 inline-flex items-center disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-neutral-600"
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
          class="ml-auto text-gray-400 bg-neutral-600 hover:bg-neutral-700 hover:text-white rounded-lg text-sm p-1.5 inline-flex items-center popup-close"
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
        :src="props.storageBaseUrl + props.item.path"
        :alt="props.item.description || 'Gallery item'"
        class="w-full rounded-lg mb-4"
      />

      <div class="space-y-4">
        <div v-if="props.item.description">
          <p class="text-white text-base">{{ props.item.description }}</p>
        </div>

        <div v-if="props.item.categories.length >= 1">
          <ul class="flex flex-wrap gap-2 list-none p-0 m-0">
            <li
              v-for="category in props.item.categories as Array<{
                id: string | number
                slug: string
              }>"
              :key="category.id"
              class="text-white px-2 py-1 rounded text-xs whitespace-nowrap"
              :class="'gcbadge-' + category.slug"
            >
              {{ mapStore.mapGalleryCategories[category.slug].name }}
            </li>
          </ul>
        </div>

        <div>
          <div class="text-sm text-primary-500">Location</div>
          <h2 class="text-neutral-300 text-lg font-semibold">
            <span>{{ props.item.pdlocation.categorie.name }}</span>
            <span class="text-neutral-400 font-normal px-3">{{
              props.item.pdlocation.categorie.categorytype.name
            }}</span>
          </h2>
          <ul class="text-white">
            <li>
              <a>
                <Icon icon="ic:round-arrow-right" width="24" height="24" style="color: #fff" /> Show
                all images for the location in a lightbox</a
              >
            </li>
            <li><a>Open Location on interactive map</a></li>
          </ul>
        </div>
        <div>
          <div class="text-sm text-primary-500">Map</div>
          <h2 class="text-neutral-300 text-lg font-semibold">
            <span>{{ props.item.pdlocation.map.name }}</span>
            <span class="text-neutral-400 font-normal px-3"
              >{{ props.item.pdserver.name }} / {{ props.item.pdserver.region }}</span
            >
          </h2>
          <div class="text-sm text-gray-400 bg-gray-800 p-1">
            Click into the map to open the location on the interactive map
          </div>
        </div>
        <div
          v-if="mapStore.mapDataFlat[props.item.pdlocation_id]"
          class="relative w-full"
          style="aspect-ratio: 1 / 1"
        >
          <img
            :src="getMap1024Url(props.item.pdlocation_id) || ''"
            class="absolute inset-0 w-full h-full object-cover rounded-lg"
          />
          <img
            src="data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 1536 1536'><path fill='%23112a93' d='M1024 768q0 106-75 181t-181 75t-181-75t-75-181t75-181t181-75t181 75t75 181M768 224q-148 0-273 73T297 495t-73 273t73 273t198 198t273 73t273-73t198-198t73-273t-73-273t-198-198t-273-73m768 544q0 209-103 385.5T1153.5 1433T768 1536t-385.5-103T103 1153.5T0 768t103-385.5T382.5 103T768 0t385.5 103T1433 382.5T1536 768' stroke-width='65' stroke='%231a43f4'/></svg>"
            width="24"
            height="24"
            class="absolute -translate-x-1/2 -translate-y-1/2 z-10 pointer-events-none"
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
