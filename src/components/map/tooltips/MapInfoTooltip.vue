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
              boundary: props.mapelem,
            },
          },
          {
            name: 'offset',
            options: {
              offset: [10, 10],
            },
          },
        ],
      })
    }
  })
}

function hideTooltip() {
  tooltipVisible.value = false
  popper?.destroy()
  popper = null
}

function updateTooltip() {
  popper?.update()
}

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
