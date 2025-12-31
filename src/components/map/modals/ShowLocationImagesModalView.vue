<script setup lang="ts">
import { computed, watch, ref, nextTick } from 'vue'
import { VueFinalModal } from 'vue-final-modal'
import { Icon } from '@iconify/vue'
import LightGallery from 'lightgallery/vue'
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
let lg // LightGallery instance

function onInitLightGallery(detail: { instance: any }) {
  lg = detail.instance
}

watch(
  () => props.location_images,
  async (newVal) => {
    images.value = newVal?.data || []
    await nextTick()
    lg.refresh()
  },
)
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

      <LightGallery
        :plugins="[lgThumbnail, lgZoom]"
        :settings="{
          speed: 400,
          thumbnail: true,
          animateThumb: true,
          thumbWidth: 100,
          thumbHeight: '80px',
          thumbMargin: 5,
          showThumbByDefault: true,
          download: false,
          licenseKey: 'XXXXXXXX-XXXXXXXX-XXXXXXXX-XXXXXXXX',
        }"
        :onInit="onInitLightGallery"
      >
        <a
          v-for="img in images"
          :key="STORAGE_BASE_URL + img.path"
          :href="STORAGE_BASE_URL + img.path"
          :data-sub-html="`<div class='caption'>${img.description}</div>`"
        >
          <img :src="STORAGE_BASE_URL + img.path" :alt="img.id" />
        </a>
      </LightGallery>
    </div>
  </VueFinalModal>
</template>

<style scoped>
.gallery-item {
  width: 150px;
  height: 150px;
  object-fit: cover;
  margin: 5px;
  cursor: pointer;
  border-radius: 8px;
  transition: transform 0.2s;
}
</style>
