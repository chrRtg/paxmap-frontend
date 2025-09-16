<!-- eslint-disable vue/block-lang -->
// eslint-disable-next-line vue/block-lang, vue/block-lang, vue/block-lang
<script setup>
import { ref, watch, nextTick } from 'vue'
import { createPopper } from '@popperjs/core'
import { useEventListener } from '@vueuse/core'
import { useMapStore } from '@/stores/mapstore'
import { Icon } from '@iconify/vue'
import { toast } from 'vue3-toastify'

const props = defineProps({
  // Required: The marker instance from Leaflet
  marker: Object,
  open: Number, // increments each time a marker is clicked
  mapelem: HTMLElement, // the map element to keep tooltip inside
})

const mapStore = useMapStore()

const tooltipVisible = ref(false)
const tooltipEl = ref(null)
const BASE_URL = import.meta.env.VITE_BASE_URL
let currentLocation = [] // current location data for the tooltip
let popper = null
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
    }
  })
}

/**
 * Hide the tooltip and destroy Popper instance
 */
function hideTooltip() {
  tooltipVisible.value = false
  popper?.destroy()
  popper = null
}

/**
 * Update the tooltip position
 */
function updateTooltip() {
  popper?.update()
}

/*
 * Watch for changes in the open prop to show/hide the tooltip
 * each time a marker is clicked, the open prop increments by 1, easiest trigger using reactivity
 */
watch(
  () => props.open,
  () => {
    mountEvents() // is run only once after component has been mounted
    showTooltip()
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

/**
 * Copy text to clipboard
 *
 * @param {*} text
 */
function copyToClipboard(text) {
  if (navigator && navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard
      .writeText(text)
      .then(() => {
        toast.success('Location copied to clipboard')
      })
      .catch((err) => {
        toast.error('Could not copy text: ', err)
      })
  } else {
    toast.error('Clipboard API not supported')
  }
  hideTooltip()
}
</script>

<template>
  <div
    v-if="tooltipVisible"
    ref="tooltipEl"
    class="absolute z-[9999] text-white bg-neutral-800 w-[210px] h-auto opacity-100 visible p-2"
  >
    <div>
      <div
        class="absolute top-1 right-1 cursor-pointer text-neutral-400 hover:text-white"
        @click="hideTooltip"
      >
        <Icon icon="mdi:close" width="18" height="18" />
      </div>
      <div class="font-semibold text-sm mb-1">{{ currentLocation.cat_name }}</div>
      <div v-if="currentLocation.description" class="text-sm bg-primary-900 p-1 mb-1">
        {{ currentLocation.description }}
      </div>
      <div
        class="flex items-center justify-start text-xs text-neutral-300 bg-neutral-700 hover:bg-neutral-500"
        title="Copy location shortlink to clipboard"
        @click="copyToClipboard(`${BASE_URL}map/${currentLocation.pd_id}`)"
      >
        <Icon icon="oui:copy-clipboard" width="16" height="16" class="m-1 color-primary-500" />
        Copy Shortlink&nbsp;<span class="font-semibold">{{ currentLocation.pd_id }}</span>
      </div>
    </div>
  </div>
</template>
