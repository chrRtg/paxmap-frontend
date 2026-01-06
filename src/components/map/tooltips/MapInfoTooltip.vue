<!-- eslint-disable vue/block-lang -->
// eslint-disable-next-line vue/block-lang, vue/block-lang, vue/block-lang
<script setup>
import { ref, watch, nextTick } from 'vue'
import { createPopper } from '@popperjs/core'
import { useEventListener } from '@vueuse/core'
import { useMapStore } from '@/stores/mapstore'
import { useUserStore } from '@/stores/userstore'
import { Icon } from '@iconify/vue'
import { toast } from 'vue3-toastify'
import { useI18n } from 'vue-i18n'
import dayjs from 'dayjs'
import { useUserPermissionsComposable } from '@/components/user/useUserPermissions'
import { useImageUploadModal } from '@/components/map/useImageUpload'
import { useLoginRequiredModal } from '@/components/user/useLoginRequired'
import { useLocationImageViewComposable } from '@/components/map/useLocationImageView.js'

const props = defineProps({
  // Required: The marker instance from Leaflet
  marker: Object,
  open: Number, // increments each time a marker is clicked
  mapelem: HTMLElement, // the map element to keep tooltip inside
})

const mapStore = useMapStore()
const userStore = useUserStore()
const { t } = useI18n()
const { openImageUploadModal } = useImageUploadModal()
const { openLoginRequiredModal } = useLoginRequiredModal()
const { showLocationImages } = useLocationImageViewComposable()
const { hasPermission } = useUserPermissionsComposable()

const tooltipVisible = ref(false)
const tooltipEl = ref(null)
const BASE_URL = import.meta.env.VITE_BASE_URL
const STORAGE_BASE_URL = import.meta.env.VITE_MAPTILES_URL + 'storage/'

let currentLocation = [] // current location data for the tooltip
let popper = null
let eventsMounted = false
let propsCopy = null // copy of props to have access to props, even if next marker is double-clicked

/**
 * Show the mapInfo tooltip and create Popper instance
 */
function showTooltip() {
  if (popper) {
    hideTooltip()
  }
  propsCopy = { ...props }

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
      props.marker._tooltip._container.classList.add('hidden')
    }
  })
}

/**
 * Hide the tooltip and destroy Popper instance
 */
function hideTooltip() {
  if (!popper) return
  tooltipVisible.value = false
  propsCopy.marker._tooltip._container.classList.remove('hidden')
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
        toast.success(t('mapedit.info.copied'))
      })
      .catch((err) => {
        toast.error(t('mapedit.error.notcopy', { msg: err }))
      })
  } else {
    toast.error(t('mapedit.error.notapi'))
  }
  hideTooltip()
}

/**
 * Open image upload modal
 */
const openAddGallery = () => {
  hideTooltip()
  openImageUploadModal(currentLocation.pd_id)
}

/**
 * Open login required modal
 */
const openLoginRequired = () => {
  hideTooltip()
  openLoginRequiredModal(currentLocation.pd_id)
}

/**
 * Handle gallery button click.
 * If user is logged in, open image upload modal,
 * otherwise open login-required modal.
 */
const onGalleryOpenRequest = () => {
  if (userStore.user?.id) {
    openAddGallery()
  } else {
    openLoginRequired()
  }
}

const openImageGallery = () => {
  hideTooltip()
  showLocationImages(currentLocation.pd_id)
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
        class="absolute top-0 right-0 text-gray-400 bg-neutral-600 hover:bg-neutral-700 hover:text-white rounded-lg text-sm p-0.5 m-1 ml-auto inline-flex items-center"
        @click="hideTooltip"
      >
        <Icon icon="mdi:close" width="18" height="18" />
      </div>
      <div class="font-semibold text-sm mb-1">{{ currentLocation.cat_name }}</div>

      <div v-if="currentLocation.gimg" class="relative group" @click="openImageGallery">
        <img :src="STORAGE_BASE_URL + currentLocation.gimg" alt="Gallery Image" />
        <button
          v-if="currentLocation.gimg_cnt > 1"
          @click="openImageGallery"
          class="absolute bottom-1 right-1 text-sm font-medium text-white px-2 py-1 mr-1 mb-1 bg-primary-600/80 group-hover:bg-primary-700 rounded"
        >
          {{ $t('mapedit.show_images', 'Show more images') }}
        </button>
      </div>

      <div
        v-if="currentLocation.description"
        class="text-sm bg-neutral-700 p-1 mb-1 wrap-break-word"
      >
        <p v-linkify="currentLocation.description"></p>
      </div>

      <button
        @click="onGalleryOpenRequest"
        class="flex items-center text-sm font-medium text-white p-1 bg-primary-600 hover:bg-primary-800 focus:outline-none w-full rounded-lg mt-2"
      >
        <Icon icon="tabler:camera" width="20" height="20" class="m-1 color-primary-500" />
        {{ $t('pages.addgallery.button') }}
      </button>
      <button
        class="flex items-center text-sm font-medium text-white p-1 bg-secondary-600 hover:bg-secondary-800 focus:outline-none w-full rounded-lg mt-2"
        :title="$t('mapedit.shortlink_title')"
        @click="copyToClipboard(`${BASE_URL}map/${currentLocation.pd_id}`)"
      >
        <Icon icon="lucide:clipboard-copy" width="20" height="20" class="m-1 color-primary-500" />
        {{ $t('mapedit.shortlink_button') }}
        &nbsp;<span class="font-semibold">{{ currentLocation.pd_id }}</span>
      </button>
    </div>
    <div
      v-if="hasPermission('delete_any_pdlocation')"
      class="mt-2 p-2 bg-neutral-700 text-white text-sm"
    >
      {{ currentLocation.user_id }}&nbsp; (
      {{ dayjs(currentLocation.created_at).format('dd DD.MM.YYYY HH:mm') }} )
    </div>
  </div>
</template>
