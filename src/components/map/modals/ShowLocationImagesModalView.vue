<script setup lang="ts">
import { VueFinalModal } from 'vue-final-modal'
import { Icon } from '@iconify/vue'
import { computed } from 'vue'
import 'vue3-carousel/carousel.css'
import { Carousel, Slide, Pagination, Navigation } from 'vue3-carousel'

const emit = defineEmits<{
  //  submit: [formData: FormData]
  'update:modelValue': [val: boolean]
}>()

const carouselConfig = {
  itemsToShow: 1.5,
  wrapAround: true,
  height: 600,
  gap: 15,
}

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

const images = computed<ImageItem[]>(() => {
  return props.location_images?.data ?? []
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

      <div class="carousel-container">
        <Carousel v-bind="carouselConfig">
          <Slide v-for="image in images" :key="image.id">
            <img :src="STORAGE_BASE_URL + image.path" alt="image" />
          </Slide>
          <template #addons>
            <Navigation />
            <Pagination />
          </template>
        </Carousel>
      </div>
    </div>
  </VueFinalModal>
</template>

<style scoped>
.carousel-container {
  --vc-pgn-background-color: var(--color-secondary-700);
  --vc-pgn-active-color: var(--color-secondary-300);
  --vc-nav-background: var(--color-secondary-700);
  --vc-nav-color: var(--color-secondary-300);
  --vc-nav-color-hover: var(--color-secondary-500);
  --vc-nav-border-radius: 100%;
  --vc-nav-height: 36px;
  --vc-nav-width: 36px;
  --vc-pgn-height: 10px;
  --vc-pgn-width: 36px;
}
</style>
