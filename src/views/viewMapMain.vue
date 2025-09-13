<!-- eslint-disable vue/block-lang -->
<script setup>
import { onMounted, computed, toRaw, ref, nextTick } from 'vue'
import { vResizeObserver } from '@vueuse/components'
import { useMapStore } from '@/stores/mapstore'
import { useInitMapComposable } from '@/components/map/useInitMap.js'
import { useBuildMapdataComposable } from '@/components/map/useBuildMapdata.js'
import { useMultiFetch } from '@/composables/useMultiFetch'
import { createPopper } from '@popperjs/core'

import { toast } from 'vue3-toastify'

const { initMap, initMapLocation } = useInitMapComposable()
const { buildMapData } = useBuildMapdataComposable({ openSomething })

import 'leaflet/dist/leaflet.css'
import 'leaflet.fullscreen/Control.FullScreen.css'
import 'leaflet-switch-basemap/src/L.switchBasemap.css'
import 'leaflet-control-resetview/src/L.Control.ResetView.css'

const mapStore = useMapStore() // pinia store for map state management

const showSpinner = ref(true)

const urls = [
  import.meta.env.VITE_API_URL + 'categories',
  import.meta.env.VITE_API_URL + 'pdlocations',
  import.meta.env.VITE_API_URL + 'pdservers',
]

const { results, fetchData } = useMultiFetch(urls)
const allData = computed(() => results.value.map((r) => r.data))

onMounted(() => {
  fetchApi()
})

async function fetchApi() {
  // fetch all data from the API
  await fetchData()

  // log errors from within the component
  results.value.forEach((r, i) => {
    if (!r.success) {
      console.error(`InitMap, FetchAPI Endpoint ${i + 1} failed:`, r.error)
      toast.error(`InitMap, FetchAPI Endpoint ${i + 1} failed: ${r.error.message}`)
    }
  })

  // only call loadMap if ALL were successful
  const allSuccessful = results.value.every((r) => r.success)
  if (allSuccessful) {
    initMapLocation()
    initMap()
    buildMapData(toRaw(allData.value[0]), toRaw(allData.value[1]), toRaw(allData.value[2]))
    mapStore.mapDataLoaded = true
    mapStore.mapLoaded = true
    showSpinner.value = false
  }
}

/**
 * if the map container size changes, invalidate the map size
 * @param entries
 */
function onResizeObserver() {
  mapStore.resizeMap()
}

const tooltip_elem = ref(null)
const popperInstance = ref(false)

function openSomething(event) {
  popperInstance.value = createPopper(event.target.getElement(), tooltip_elem.value, {
    placement: 'bottom',
    modifiers: [{ name: 'offset', options: { offset: [0, 8] } }],
  })
}
</script>

<template>
  <div
    ref="tooltip_elem"
    class="'absolute z-[9999] text-white bg-primary-800 w-[220px] h-auto"
    :class="[popperInstance !== false ? 'visible' : 'hidden']"
  >
    Tooltip
  </div>
  <div id="paxmap" v-resize-observer="onResizeObserver" class="flex-1 w-full h-full"></div>
  <div
    id="mapspinner"
    v-if="showSpinner"
    class="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-2000"
  >
    <!-- Loading Overlay -->
    <svg
      class="w-16 h-16 animate-spin text-orange-700/50"
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
    >
      <path
        d="M32 3C35.8083 3 39.5794 3.75011 43.0978 5.20749C46.6163 6.66488 49.8132 8.80101 52.5061 11.4939C55.199 14.1868 57.3351 17.3837 58.7925 20.9022C60.2499 24.4206 61 28.1917 61 32C61 35.8083 60.2499 39.5794 58.7925 43.0978C57.3351 46.6163 55.199 49.8132 52.5061 52.5061C49.8132 55.199 46.6163 57.3351 43.0978 58.7925C39.5794 60.2499 35.8083 61 32 61C28.1917 61 24.4206 60.2499 20.9022 58.7925C17.3837 57.3351 14.1868 55.199 11.4939 52.5061C8.801 49.8132 6.66487 46.6163 5.20749 43.0978C3.7501 39.5794 3 35.8083 3 32C3 28.1917 3.75011 24.4206 5.2075 20.9022C6.66489 17.3837 8.80101 14.1868 11.4939 11.4939C14.1868 8.80099 17.3838 6.66487 20.9022 5.20749C24.4206 3.7501 28.1917 3 32 3L32 3Z"
        stroke="currentColor"
        stroke-width="8"
        stroke-linecap="round"
        stroke-linejoin="round"
      ></path>
      <path
        d="M32 3C36.5778 3 41.0906 4.08374 45.1692 6.16256C49.2477 8.24138 52.7762 11.2562 55.466 14.9605C58.1558 18.6647 59.9304 22.9531 60.6448 27.4748C61.3591 31.9965 60.9928 36.6232 59.5759 40.9762"
        stroke="currentColor"
        stroke-width="8"
        stroke-linecap="round"
        stroke-linejoin="round"
        class="text-orange-500"
      ></path>
    </svg>
  </div>
</template>

<style scoped>
#paxmap {
  background-color: var(--color-neutral-700);
}
</style>

<style>
#paxmap {
  background-color: var(--color-neutral-700);
}

.marker_icon {
  border-radius: 3rem 3rem;
  background-color: rgba(200, 200, 255, 0.2);
  border-color: #0000ff75;
}

.marker_ownericon {
  border-radius: 3rem 3rem;
  background-color: rgba(221, 62, 30, 0.2);
  border: 1px solid rgba(221, 62, 30, 0.637);
}

.marker_desc_border {
  border: 1px solid rgb(221, 117, 30) !important;
}

#map .text-label {
  color: rgb(255, 255, 255);
  font-size: 2em;
  font-weight: regular;
  white-space: nowrap;
  text-shadow:
    -1px -1px 0 #000,
    1px -1px 0 #000,
    -1px 1px 0 #000,
    1px 1px 0 #000;
}
</style>
