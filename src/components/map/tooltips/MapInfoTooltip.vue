<script setup lang="ts">
import { ref, watch, nextTick } from 'vue'
import { createPopper, type Instance } from '@popperjs/core'
import { useEventListener } from '@vueuse/core'
import { useMapStore } from '@/stores/mapstore'

const props = defineProps<{
  // Required: The marker instance from Leaflet
  marker: L.Marker | null
  open: number | null
  mapelem: HTMLElement | null
}>()

const mapStore = useMapStore()

const tooltipVisible = ref(false)
const tooltipEl = ref<HTMLElement | null>(null)
let popper: Instance | null = null
let eventsMounted = false

/**
 * Show the mapInfo tooltip and create Popper instance
 */
function showTooltip() {
  tooltipVisible.value = true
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
</script>

<template>
  <div
    v-if="tooltipVisible"
    ref="tooltipEl"
    class="absolute z-[9999] text-white bg-[#272b30] text-[0.8rem] w-[220px] h-auto opacity-100 visible p-3 pointer-events-none"
  >
    <div>
      <div class="font-semibold mb-1">Marker position</div>
      <div class="text-xs">
        OPtItons: <span class="font-mono">{{ props.marker.options.myCustomId }}</span>
      </div>
    </div>
  </div>
</template>
