<script setup lang="ts">
import { ref, watch, nextTick, onBeforeUnmount } from 'vue'
import { VueFinalModal } from 'vue-final-modal'
import { Icon } from '@iconify/vue'
import lightGallery from 'lightgallery'
import lgThumbnail from 'lightgallery/plugins/thumbnail'
import lgZoom from 'lightgallery/plugins/zoom'
// Styles
import 'lightgallery/css/lightgallery.css'
import 'lightgallery/css/lg-thumbnail.css'
import 'lightgallery/css/lg-zoom.css'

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
let lg = null // LightGallery instance

watch(
  () => props.location_images,
  async (newVal) => {
    images.value = newVal?.data || []
    await nextTick()
    // Init native LightGallery on the DOM node
    lg = lightGallery(galleryEl.value, {
      plugins: [lgThumbnail, lgZoom],
      speed: 400,
      // If you see a console warning, set a licenseKey per docs:
      licenseKey: '0000-0000-000-0000',
    })
  },
)

onBeforeUnmount(() => {
  lg?.destroy()
})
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

      <div class="px-5 pt-5 flex-shrink-0">
        <p class="mb-3 text-2xl font-semibold leading-5 text-slate-300">
          Jede Menge Bilder zu dieser Location
        </p>
      </div>

      <div ref="galleryEl" class="lg-grid overflow-y-auto flex-1 px-5 pb-5">
        <a
          v-for="img in images"
          :key="STORAGE_BASE_URL + img.path"
          :href="STORAGE_BASE_URL + img.path"
          :data-sub-html="`<div class='caption'>${img.description}</div>`"
        >
          <img :src="STORAGE_BASE_URL + img.path" :alt="img.id" />
        </a>
      </div>
    </div>
  </VueFinalModal>
</template>

<style scoped>
.lg-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 8px;
  justify-content: space-between;
}
@media (min-width: 768px) {
  .lg-grid {
    grid-template-columns: repeat(3, 1fr);
  }
}
@media (min-width: 1024px) {
  .lg-grid {
    grid-template-columns: repeat(3, 1fr);
  }
}
.lg-grid a {
  display: block;
  width: 100%;
  height: 100%;
}
.lg-grid a img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.caption {
  padding: 8px;
  text-align: center;
}
</style>
