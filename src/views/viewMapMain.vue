<!-- eslint-disable vue/block-lang -->
<script setup>
import { onMounted, computed, toRaw, ref, watch } from 'vue'
import { vResizeObserver } from '@vueuse/components'
import { useMapStore } from '@/stores/mapstore'
import { useUserStore } from '@/stores/userstore'
import { useInitMapComposable } from '@/components/map/useInitMap'
import { useBuildMapdataComposable } from '@/components/map/useBuildMapdata'
import { useMapHistoryComposable } from '@/components/map/useMapHistory'
import { useMultiFetch } from '@/composables/useMultiFetch'
import { useRoute } from 'vue-router'
import { toast } from 'vue3-toastify'
import MapInfoTooltip from '@/components/map/tooltips/MapInfoTooltip.vue'
import MapEditTooltip from '@/components/map/tooltips/MapEditTooltip.vue'
import MapCreateTooltip from '@/components/map/tooltips/MapCreateTooltip.vue'
import { useUserPermissionsComposable } from '@/components/user/useUserPermissions'
import { useI18n } from 'vue-i18n'
import { useHead } from '@unhead/vue'

const { initMap, initMapLocation, reqestMapLocation } = useInitMapComposable()
const { buildMapData } = useBuildMapdataComposable()
const { hasPermission, isOwnerOfLocation, isMarkerLocation } = useUserPermissionsComposable()
const { getFirstMapHistoryEntry } = useMapHistoryComposable()

import 'leaflet/dist/leaflet.css'
import 'leaflet.fullscreen/Control.FullScreen.css'
import '@chrRtg/L.switchBasemap/src/L.switchBasemap.css'
import 'leaflet-control-resetview/src/L.Control.ResetView.css'

const mapStore = useMapStore() // pinia store for map state management
const userStore = useUserStore() // pinia store for user state management
const { t } = useI18n()
const showSpinner = ref(true)

const route = useRoute()
const routeparam_id = route.params.id

// prepare the parameters for the location fetch based on user marker visibility settings
const getloc_params = new URLSearchParams({
  scope: userStore.markervisibility,
  clan_id: userStore.getGuildId ? userStore.getGuildId : null,
})

const urls = [
  import.meta.env.VITE_API_URL + 'categories',
  import.meta.env.VITE_API_URL + `pdlocations?${getloc_params}`,
  import.meta.env.VITE_API_URL + 'pdservers',
]

const { results, fetchData } = useMultiFetch(urls)
const allData = computed(() => results.value.map((r) => r.data))

const pageTitle = t('pages.map.title')
const pageDescription = t('pages.map.desc')
useHead({
  title: pageTitle,
  htmlAttrs: {
    lang: userStore.getLanguage, // <html lang="en"> (or whatever value is in lang)
  },
  link: [
    {
      rel: 'canonical',
      href: `https://map.paxtools.info/${userStore.getLanguage}/map`,
    },
    {
      rel: 'alternate',
      hreflang: 'en-US',
      href: 'https://map.paxtools.info/en/map',
    },
    {
      rel: 'alternate',
      hreflang: 'de',
      href: 'https://map.paxtools.info/de/map',
    },
    {
      rel: 'alternate',
      hreflang: 'fr',
      href: 'https://map.paxtools.info/fr/map',
    },
    {
      rel: 'alternate',
      hreflang: 'es',
      href: 'https://map.paxtools.info/es/map',
    },
    {
      rel: 'alternate',
      hreflang: 'pl',
      href: 'https://map.paxtools.info/pl/map',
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

onMounted(() => {
  checkOldPaxMapVersion()
  fetchApi()
})

// wait until the map data has been fetched from the API and processed
watch(
  () => mapStore.mapLoaded,
  () => {
    addMapAltClick()
  },
)

async function fetchApi() {
  // fetch all data from the API
  await fetchData()

  // log errors from within the component
  results.value.forEach((r, i) => {
    if (!r.success) {
      console.error(`InitMap, FetchAPI Endpoint ${i + 1} failed:`, r.error)
      toast.error(t('mapedit.error.http_err_fetch', { cnt: i + 1, msg: r.error.message }), {
        autoClose: 10000,
      })
    }
  })

  // only call loadMap if ALL were successful
  const allSuccessful = results.value.every((r) => r.success)
  if (allSuccessful) {
    initMapLocation()
    initMap()
    buildMapData(
      toRaw(allData.value[0]),
      toRaw(allData.value[1]),
      toRaw(allData.value[2]),
      routeparam_id ? true : false,
    )
    const locationToRequest = routeparam_id || userStore.getDirectlocation
    if (locationToRequest) {
      // if the map route contains a location id or userStore contains a directlocation id, show that location / map / server
      reqestMapLocation(locationToRequest)
      userStore.setDirectlocation(null) // reset directlocation after use
    }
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

const marker_elem = ref(null) // the currently selected marker element
const map_elem = ref(null) // the map container element
const infoMarker_open = ref(0) // marker info tooltip open state
const editMarker_open = ref(0) // marker edit tooltip open state
const createMarker_open = ref(0) // marker create tooltip open state

/**************************************************************
 * Edit Location Marker Handling
 */

/**
 * Handle marker info display.
 * invoked from useBuildMapdataComposable when a marker is clicked
 * @param event the marker click event
 */
watch(
  () => mapStore.openMarkerInfoTrigger,
  (data) => {
    if (isMarkerLocation(data.e.target.options.myCustomId)) {
      marker_elem.value = data.e.target
      infoMarker_open.value++
      editMarker_open.value--
      createMarker_open.value--
    }
  },
)

/**
 * Open the marker edit tooltip
 *  has guard: only open the edit tooltip for a location the user is the owner of
 *   OR
 *  the permission to  delete any location (which includes editing of any kind of location)
 * used by useBuildMapdataComposable when a marker is clicked
 *
 * @param event the marker click event
 */
watch(
  () => mapStore.openMarkerCRUDTrigger,
  (data) => {
    if (
      (isMarkerLocation(data.e.target.options.myCustomId) &&
        (isOwnerOfLocation(data.e.target.options.myCustomId) ||
          hasPermission('update_pdlocation'))) ||
      hasPermission('delete_any_pdlocation')
    ) {
      marker_elem.value = data.e.target
      editMarker_open.value++
      infoMarker_open.value--
      createMarker_open.value--
    }
  },
)

/**************************************************************
 * Create Location Marker Handling
 */
const create_group = ref(null)
const create_category = ref(null)
const create_latlng = ref([])

// watch if a create location event was triggered
watch(
  () => mapStore.locationCreateTrigger,
  (val) => {
    if (hasPermission('create_pdlocation') || hasPermission('delete_any_pdlocation')) {
      create_group.value = val.group
      create_category.value = val.category
      create_latlng.value = val.latlng
      createMarker_open.value++
      infoMarker_open.value--
      editMarker_open.value--
    }
  },
)

function addMapAltClick() {
  if (!mapStore.map) return
  mapStore.map.on('click', function (e) {
    if (e.originalEvent.altKey) {
      if (hasPermission('create_pdlocation') || hasPermission('delete_any_pdlocation')) {
        const firstHistoryEntry = getFirstMapHistoryEntry()
        const categoryElem = mapStore.mapCategoriesLookup[firstHistoryEntry]
        mapStore.fireLocationCreateTrigger(categoryElem.ct, categoryElem.slug, [
          e.latlng.lat,
          e.latlng.lng,
        ])
      }
    }
  })
}

/**
 * Delete a cookie by setting its expiration date to a past date.
 * @param name the cookie name
 */
function deleteCookie(name) {
  document.cookie = name + '=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;'
}

/**
 * Check for old paxmap version data in localStorage and clear it if found.
 * This prevents conflicts with the new version of PaxmaP.
 * Also deletes cookies used in the old version.
 */
function checkOldPaxMapVersion() {
  if (localStorage.getItem('pdlang') || localStorage.getItem('paxmap')) {
    localStorage.clear()
    deleteCookie('atok')
    deleteCookie('useravatar')
    deleteCookie('username')
  }
}
</script>

<template>
  <MapInfoTooltip :marker="marker_elem" :mapelem="map_elem" :open="infoMarker_open" />
  <MapEditTooltip :marker="marker_elem" :mapelem="map_elem" :open="editMarker_open" />
  <MapCreateTooltip
    :group="create_group"
    :category="create_category"
    :latlng="create_latlng"
    :mapelem="map_elem"
    :open="createMarker_open"
  />
  <div
    id="paxmap"
    ref="map_elem"
    v-resize-observer="onResizeObserver"
    class="flex-1 w-full h-full relative"
    :style="!showSpinner ? '' : 'background-image: url(\'/img/paxmap_bg.jpg\')'"
  ></div>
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

<style>
#paxmap {
  background-color: var(--color-neutral-700);
}

.leaflet-marker-icon.marker_icon {
  border-radius: 3rem 3rem;
  background-color: rgba(200, 200, 255, 0.2);
  border: 1px solid #0000ff75;
}

.leaflet-marker-icon.marker_ownericon {
  border-radius: 3rem 3rem;
  border: 1px solid rgba(221, 62, 30, 0.637);
  /* Outer border effect */
  box-shadow: 0 0 0 2px rgba(64, 255, 0, 0.4);
}

/* Ensure the image inside our DivIcon fills the container */

.leaflet-marker-icon.marker_desc_border {
  border: 2px solid rgba(221, 117, 30, 1) !important;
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

.marker_ripple {
  animation: ripple-effect 1s linear 0s infinite;
}

@keyframes ripple-effect {
  0% {
    box-shadow: 0 0 0 0 rgba(255, 123, 0, 0.9);
  }
  70% {
    box-shadow: 0 0 0 20px rgba(255, 123, 0, 0);
  }
  100% {
    box-shadow: 0 0 0 0 rgba(255, 123, 0, 0);
  }
}
</style>
