<!-- eslint-disable vue/block-lang -->
// eslint-disable-next-line vue/block-lang, vue/block-lang, vue/block-lang
<script setup>
import { ref, watch, nextTick } from 'vue'
import { createPopper } from '@popperjs/core'
import { useEventListener } from '@vueuse/core'
import { useMapStore } from '@/stores/mapstore'
import { Icon } from '@iconify/vue'
import { useMapCRUDComposable } from '@/components/map/useMapCRUD'
import { useMapFilterComposable } from '@/components/map/useMapFilter.js'
import * as L from 'leaflet'

const props = defineProps({
  open: Number, // increments each time a marker is clicked
  mapelem: HTMLElement, // the map element to keep tooltip inside
  group: {
    type: String,
    default: '',
  },
  category: {
    type: String,
    default: '',
  },
  latlng: {
    type: Array,
    default: () => [],
  },
})

const mapStore = useMapStore()
const { createLocation } = useMapCRUDComposable()
const { trueFilterstate } = useMapFilterComposable()

const tooltipVisible = ref(false) // tooltip visibility state
const tooltipEl = ref(null) // the tooltip element ref

const marker_description = ref('') // marker description
let markerInstance = null // the leaflet marker instance
let markerDOM = null

let popper = null // Popper instance
let eventsMounted = false // map events are mounted only once
let categoryElem = null

/**
 * Show the mapInfo tooltip and create Popper instance
 */
function showTooltip() {
  if (popper || markerInstance) {
    removeMarker()
  }
  trueFilterstate(props.group, props.category) // ensure category is visible
  tooltipVisible.value = true
  categoryElem = mapStore.mapCategoriesLookup[props.category]
  createEditableMarker(props.category, props.group)

  nextTick(() => {
    // wait until DOM has updated
    popper = createPopper(markerDOM, tooltipEl.value, {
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
  })
  mountWhileEditEvents()
}

/**
 * Hide the tooltip and destroy Popper instance
 */
function hideTooltip() {
  tooltipVisible.value = false

  if (markerDOM) {
    markerDOM.classList.remove('marker_ripple')
  }

  if (!popper) return
  // destroy popper
  popper?.destroy()
  popper = null
}

/**
 * Remove the marker from the map and hide the tooltip
 */
function removeMarker() {
  if (markerInstance) {
    mapStore.map.removeLayer(markerInstance)
  }
  markerInstance = null
  unMountWhileEditEvents()
  hideTooltip()
}

/**
 * Update the tooltip position
 */
function updateTooltip() {
  popper?.update()
}

/**
 * Marker onDragEnd event handlers
 *
 * @param event Drag event
 */
// eslint-disable-next-line @typescript-eslint/no-unused-vars
function onDragStart(event) {
  tooltipEl.value.style.display = 'none'
}
/**
 * Marker onDragEnd event handlers
 *
 * @param event Drag event
 */
// eslint-disable-next-line @typescript-eslint/no-unused-vars
function onDragEnd(event) {
  tooltipEl.value.style.display = 'block'
  updateTooltip()
}

/**
 * Save the new location to the api
 */
function saveNewLocation() {
  const locData = {
    lat: markerInstance.getLatLng().lat,
    lng: markerInstance.getLatLng().lng,
    description: marker_description.value,
    c_slug: props.category,
    ct_slug: props.group,
  }

  createLocation(locData)
  removeMarker()
  marker_description.value = ''
}

/**
 * Create a new editable marker at the center of the map
 * @param cSlug  Location category slug
 * @param ctSlug  Location group slug
 */
function createEditableMarker(cSlug, ctSlug) {
  // define icon
  const pdIcon = L.icon({
    iconUrl: '/img/crosshair.png',
    iconSize: [32, 32], // size of the icon
    iconAnchor: [16, 16], // point of the icon which will correspond to marker's location
    shadowAnchor: [32, 16],
    className: 'marker_icon lid-newlocation',
  })

  // If latlng prop is provided and valid, use it; otherwise, use map center
  const initialLatLng =
    props.latlng.length === 2 && !isNaN(props.latlng[0]) && !isNaN(props.latlng[1])
      ? L.latLng(props.latlng[0], props.latlng[1])
      : mapStore.map.getCenter()

  // Create a new marker
  markerInstance = new L.Marker(initialLatLng, {
    draggable: true,
    myCustomId: 'newlocation',
    ct_slug: ctSlug,
    c_slug: cSlug,
    icon: pdIcon,
  })

  mapStore.mapData[mapStore.mapname]['mapdatalayer'][props.group][props.category].addLayer(
    markerInstance,
  )

  nextTick(() => {
    markerDOM = markerInstance.getElement()
    markerDOM.classList.add('marker_ripple')

    markerInstance.addEventListener('dragend', onDragEnd)
    markerInstance.addEventListener('dragstart', onDragStart)
  })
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
      showTooltip()
      mountEvents()
    } else {
      removeMarker()
    }
  },
)

/**
 * Mount map events only once
 */
function mountEvents() {
  if (!eventsMounted) {
    // useEventListener(mapStore.map, 'click', () => {
    //   removeMarker()
    // })
    useEventListener(mapStore.map, 'zoomend', () => {
      updateTooltip()
    })
    useEventListener(mapStore.map, 'move', () => {
      updateTooltip()
    })
  }
  eventsMounted = true
}

let whileEditEventsAltEnter = null

/**
 * Mount marker events for Alt+S to save the new location
 * after save or cancel editing we unmount the events with unMountWhileEditEvents()
 */
function mountWhileEditEvents() {
  whileEditEventsAltEnter = useEventListener(document, 'keydown', (e) => {
    if (e.key === 's' && e.altKey) {
      saveNewLocation()
    }
  })
}

/**
 * Unmount marker events
 */
function unMountWhileEditEvents() {
  if (whileEditEventsAltEnter) {
    whileEditEventsAltEnter()
    whileEditEventsAltEnter = null
  }
}
</script>

<template>
  <div
    v-if="tooltipVisible"
    ref="tooltipEl"
    class="absolute z-[9999] text-white bg-neutral-800 w-[260px] h-auto opacity-100 visible p-2"
  >
    <div>
      <div
        class="absolute top-0 right-0 text-gray-400 bg-neutral-600 hover:bg-neutral-700 hover:text-white rounded-lg text-sm p-0.5 m-1 ml-auto inline-flex items-center"
        @click.prevent="removeMarker"
      >
        <Icon icon="mdi:close" width="18" height="18" />
      </div>
      <div class="font-semibold text-sm mb-1">
        {{ $t('mapedit.new_marker') }} &raquo;{{ categoryElem.name }}&laquo;
      </div>
      <textarea
        v-model="marker_description"
        :placeholder="$t('mapedit.textbox_placeholder')"
        class="w-full text-sm p-1 text-white bg-secondary-900/60 focus:outline-none focus:ring-1 focus:ring-secondary-500"
        rows="3"
        maxlength="255"
      />
      <div class="flex items-center">
        <a
          href="#"
          @click.prevent="removeMarker"
          class="flex items-center text-sm text-center text-neutral-400 underline hover:text-neutral-200"
        >
          <Icon icon="mdi:close" class="size-6" color="var(--color-neutral-400)" />
          {{ $t('message.cancel') }}
        </a>
        <button
          @click.prevent="saveNewLocation"
          class="flex items-center text-sm bg-primary-500 hover:bg-primary-700 focus:outline-none rounded-lg ml-auto m-1 px-6"
        >
          <Icon
            icon="material-symbols:save-outline"
            class="size-6"
            :title="$t('mapedit.save_location')"
          />
          {{ $t('message.save') }}
        </button>
      </div>
      <div class="text-xs text-neutral-300 mt-2 p-1 px-2 bg-neutral-700">
        <span>{{ $t('mapedit.edit_help') }}</span>
      </div>
    </div>
  </div>
</template>
