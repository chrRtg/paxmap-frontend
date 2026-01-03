<script setup lang="ts">
import { ref, watch, nextTick, onBeforeUnmount } from 'vue'
import { VueFinalModal } from 'vue-final-modal'
import { Icon } from '@iconify/vue'
import { useUserStore } from '@/stores/userstore'
import { useMapStore } from '@/stores/mapstore'
import lightGallery from 'lightgallery'
import lgThumbnail from 'lightgallery/plugins/thumbnail'
import lgZoom from 'lightgallery/plugins/zoom'
import lgFullscreen from 'lightgallery/plugins/fullscreen'
import type { LightGallery } from 'lightgallery/lightgallery'
// Styles
import 'lightgallery/css/lightgallery.css'
import 'lightgallery/css/lg-thumbnail.css'
import 'lightgallery/css/lg-zoom.css'
import 'lightgallery/css/lg-fullscreen.css'

const userStore = useUserStore()
const mapStore = useMapStore()

const emit = defineEmits<{
  //  submit: [formData: FormData]
  'update:modelValue': [val: boolean]
}>()

type ImageItem = {
  id: number
  path: string
  filename: string
  user_id: number
  pdserver_id: number
  pdlocation_id: number
  description?: string
  created_at: string
  updated_at: string
  user: { id: number; name: string }
}

type LocationImagesPayload = { data: ImageItem[] }

const props = defineProps<{
  location_id: number
  location_images: LocationImagesPayload | null
}>()

const STORAGE_BASE_URL = import.meta.env.VITE_MAPTILES_URL + 'storage/'

const images = ref<ImageItem[]>([])
const galleryEl = ref(null)
let lg: LightGallery | null = null // LightGallery instance

// Watch for changes in location_images prop. If they were loaded
// after modal open, we init LightGallery here.
watch(
  () => props.location_images,
  async (newVal) => {
    images.value = newVal?.data || []
    await nextTick()
    // Destroy existing gallery if it exists
    if (lg) {
      lg.destroy()
      lg = null
    }
    // Init native LightGallery on the DOM node if available
    if (galleryEl.value) {
      lg = lightGallery(galleryEl.value, {
        plugins: [lgThumbnail, lgZoom, lgFullscreen],
        speed: 400,
        fullScreen: true,
        download: false,
        share: false,
        addClass: 'pd-lg',
        licenseKey: '0000-0000-000-0000',
      })
    }
  },
)

onBeforeUnmount(() => {
  lg?.destroy()
})

/**
 * Get category name by location PD ID
 * @param locId
 */
function getCategoryNameByLocationId(locId: number | undefined) {
  let localizedCatName = ''
  if (!locId) return ''
  const loc = mapStore.mapDataFlat[locId] as { cat_slug: string } | undefined
  if (loc) {
    const locCat = (mapStore.mapCategoriesLookup as unknown as Record<string, { name: string }>)[
      loc.cat_slug
    ]
    localizedCatName = locCat ? locCat.name : loc.cat_slug
  }
  return localizedCatName
}
</script>

<template>
  <VueFinalModal
    class="flex justify-center items-center"
    @update:model-value="(val) => emit('update:modelValue', val)"
  >
    <div
      class="relative text-white bg-neutral-800 rounded-lg w-[80vw] max-w-[95vw] h-[90vh] max-h-[95vh] flex flex-col"
    >
      <button
        type="button"
        class="absolute top-2 right-2 z-10 text-gray-400 bg-neutral-600 hover:bg-neutral-700 hover:text-white rounded-lg text-sm p-1.5 inline-flex items-center popup-close"
        @click="emit('update:modelValue', false)"
      >
        <Icon icon="material-symbols:close" width="24" height="24" />
        <span class="sr-only">{{ $t('message.close_modal') }}</span>
      </button>

      <div class="px-5 py-5 flex-shrink-0">
        <p
          class="pb-5 text-2xl font-semibold leading-5 text-slate-300"
          v-html="
            $t('mapedit.imageview.title', {
              location: getCategoryNameByLocationId(props.location_id),
              server: userStore.server.name,
            })
          "
        ></p>
      </div>

      <div
        ref="galleryEl"
        class="lg-justified overflow-y-auto flex-1 px-5 pb-2"
        style="min-height: 0"
      >
        <a
          v-for="img in images"
          :key="STORAGE_BASE_URL + img.path"
          :href="STORAGE_BASE_URL + img.path"
          :data-sub-html="`<div class='caption'>${img.description ?? ''} by ${img.user.name}</div>`"
        >
          <img :src="STORAGE_BASE_URL + img.path" :alt="img.description ?? ''" />
        </a>
      </div>
      <div class="text-xs text-neutral-300 m-2 p-2 bg-neutral-700">
        {{ $t('mapedit.imageview.hint') }}
      </div>
    </div>
  </VueFinalModal>
</template>

<style scoped>
.lg-justified {
  display: flex;
  flex-wrap: wrap;
  gap: 14px;
  align-items: flex-start;
  justify-content: flex-start;
}

.lg-justified a {
  flex-grow: 1;
  height: 250px;
  overflow: hidden;
  cursor: pointer;
  border: 2px solid var(--color-secondary-500);
  transition: border-color 0.3s ease;
}

.lg-justified a:hover {
  border-color: var(--color-secondary-800);
}

.lg-justified a img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center;
  transition: transform 0.3s ease;
  display: block;
}

.lg-justified a:hover img {
  transform: scale(1.05);
}

/* Force last item in each row to fill remaining space */
.lg-justified a:last-child {
  flex-grow: 10;
}

/* Prevent images from being too narrow */
.lg-justified a {
  min-width: 200px;
  max-width: 100%;
}

/* On smaller screens, allow images to be narrower */
@media (max-width: 768px) {
  .lg-justified a {
    height: 200px;
    min-width: 150px;
  }
}

.caption {
  padding: 8px;
  text-align: center;
}
</style>

<style>
.pd-lg .lg-sub-html .caption {
  background-color: var(--color-neutral-800);
  opacity: 0.85;
}
.pd-lg .lg-thumb-item {
  border-color: var(--color-secondary-800);
}
.pd-lg .lg-thumb-item.active,
.pd-lg .lg-thumb-item:hover {
  border-color: var(--color-secondary-200);
}
</style>
