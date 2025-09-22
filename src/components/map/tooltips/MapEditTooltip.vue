<!-- eslint-disable vue/block-lang -->
// eslint-disable-next-line vue/block-lang, vue/block-lang, vue/block-lang
<script setup>
import { ref, watch, nextTick } from 'vue'
import { createPopper } from '@popperjs/core'
import { useEventListener } from '@vueuse/core'
import { useMapStore } from '@/stores/mapstore'
import { Icon } from '@iconify/vue'
import { map } from 'leaflet'

const props = defineProps({
  // Required: The marker instance from Leaflet
  marker: Object,
  open: Number, // increments each time a marker is clicked
  mapelem: HTMLElement, // the map element to keep tooltip inside
})

const mapStore = useMapStore()

const tooltipVisible = ref(false)
const tooltipEl = ref(null)
let currentLocation = [] // current location data for the tooltip
let popper = null
let markerIcon = null
let eventsMounted = false

/**
 * Show the mapInfo tooltip and create Popper instance
 */
function showTooltip() {
  tooltipVisible.value = true
  currentLocation = getLocation(props.marker?.options.myCustomId)
  nextTick(() => {
    // wait until DOM has updated
    const markerEl = props.marker?.getElement() || null
    if (markerEl && tooltipEl.value) {
      markerIcon = markerEl
      popper = createPopper(markerEl, tooltipEl.value, {
        placement: 'left-start',
        modifiers: [
          {
            name: 'flip',
            options: {
              fallbackPlacements: ['top-end', 'bottom-end', 'right-start'],
              removeOnDestroy: true,
              boundary: props.mapelem, // keep tooltip inside map element
            },
          },
          {
            name: 'offset',
            options: {
              offset: [14, 2],
            },
          },
        ],
      })
      enableMarkerEditable()
    }
  })
}

/**
 * Hide the tooltip and destroy Popper instance
 */
function hideTooltip() {
  tooltipVisible.value = false
  disableMarkerEditable(true)
  popper?.destroy()
  popper = null
}

/**
 * Update the tooltip position
 */
function updateTooltip() {
  popper?.update()
}

function enableMarkerEditable() {
  if (markerIcon) {
    markerIcon.src = './img/crosshair.png'
    markerIcon.style.cursor = 'move'
    markerIcon.classList.add('marker_ripple')

    props.marker.dragging.enable()
    props.marker.addEventListener('dragstart', onDragStart)
    props.marker.addEventListener('dragend', onDragEnd)
  }
}

function disableMarkerEditable(restorePosition = false) {
  if (markerIcon) {
    markerIcon.src = mapStore.mapCategoriesLookup[currentLocation.cat_slug].icon
    markerIcon.style.cursor = ''
    markerIcon.classList.remove('marker_ripple')
    props.marker.dragging.disable()

    if (restorePosition) {
      props.marker.setLatLng([currentLocation.lat, currentLocation.lon])
    }

    props.marker.removeEventListener('dragstart', onDragStart)
    props.marker.removeEventListener('dragend', onDragEnd)
  }
}

function onDragStart(event) {
  tooltipEl.value.style.display = 'none'
}
function onDragEnd(event) {
  tooltipEl.value.style.display = 'block'
  updateTooltip()
}

/*
 * Watch for changes in the open prop to show/hide the tooltip
 * each time a marker is clicked, the open prop increments by 1,
 * to close the tooltip, the open prop must be decremented in the parent component
 */
watch(
  () => props.open,
  (newVal, oldVal) => {
    if (newVal > oldVal) {
      mountEvents() // is run only once after component has been mounted
      showTooltip()
    } else {
      hideTooltip()
    }
  },
)

/**
 * Mount map events only once
 */
function mountEvents() {
  if (!eventsMounted) {
    useEventListener(mapStore.map, 'click', () => {
      hideTooltip()
    })
    useEventListener(mapStore.map, 'zoomend', () => {
      updateTooltip()
    })
    useEventListener(mapStore.map, 'move', () => {
      updateTooltip()
    })
  }
  eventsMounted = true
}

/**
 * Get location data from location ID
 * store it in ref() currentLocation
 * @param locid Location ID
 * @returns location data object
 */
function getLocation(locid) {
  return mapStore.mapDataFlat[locid]
}
</script>

<template>
  <div
    v-if="tooltipVisible"
    ref="tooltipEl"
    class="absolute z-[9999] text-white bg-neutral-800 w-[250px] h-auto opacity-100 visible p-2"
  >
    <div>
      <div
        class="absolute top-0 right-0 text-gray-400 bg-neutral-600 hover:bg-neutral-700 hover:text-white rounded-lg text-sm p-0.5 m-1 ml-auto inline-flex items-center"
        @click="hideTooltip"
      >
        <Icon icon="mdi:close" width="18" height="18" />
      </div>
      <div class="font-semibold text-sm mb-1">{{ currentLocation.cat_name }}</div>
      <textarea
        v-model="currentLocation.description"
        placeholder="details..."
        class="w-full text-sm p-1 text-white bg-secondary-900/60 focus:outline-none focus:ring-1 focus:ring-secondary-500"
        rows="3"
      />
      <div class="flex items-center">
        <button
          class="flex items-center text-sm text-center text-neutral-200 bg-red-900 hover:bg-neutral-700 hover:text-white focus:outline-none rounded-lg px-2 m-1"
        >
          <Icon
            icon="material-symbols:delete-forever-outline"
            class="size-6"
            title="delete location"
            color="var(--color-red-400)"
          />Delete
        </button>
        <button
          class="flex items-center text-sm bg-primary-500 hover:bg-primary-700 focus:outline-none rounded-lg ml-auto m-1 px-6"
        >
          <Icon icon="material-symbols:save-outline" class="size-6" title="save location" />
          Save
        </button>
      </div>
      <div class="text-xs text-neutral-300 mt-2 p-1 px-2 bg-neutral-700">
        Drag marker to his position, if you like add some notes, then click 'save'
      </div>
    </div>
  </div>
</template>
