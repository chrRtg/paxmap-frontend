<script setup lang="ts">
import { ref, computed } from 'vue'
import { VueFinalModal } from 'vue-final-modal'
import { Icon } from '@iconify/vue'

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

const images = computed<ImageItem[]>(() => {
  return props.location_images?.data ?? []
})

// Lightbox state
const lightboxOpen = ref(false)
const currentImageIndex = ref(0)

const currentImage = computed(() => images.value[currentImageIndex.value])

const openLightbox = (index: number) => {
  currentImageIndex.value = index
  lightboxOpen.value = true
}

const closeLightbox = () => {
  lightboxOpen.value = false
}

const nextImage = () => {
  currentImageIndex.value = (currentImageIndex.value + 1) % images.value.length
}

const prevImage = () => {
  currentImageIndex.value =
    (currentImageIndex.value - 1 + images.value.length) % images.value.length
}

// Swipe functionality
const touchStartX = ref(0)
const touchEndX = ref(0)
const isDragging = ref(false)

const handleTouchStart = (e: TouchEvent) => {
  touchStartX.value = e.touches[0].clientX
}

const handleTouchMove = (e: TouchEvent) => {
  touchEndX.value = e.touches[0].clientX
}

const handleTouchEnd = () => {
  const swipeDistance = touchStartX.value - touchEndX.value
  const minSwipeDistance = 50 // Minimum distance for a swipe

  if (Math.abs(swipeDistance) > minSwipeDistance) {
    if (swipeDistance > 0) {
      // Swiped left - show next image
      nextImage()
    } else {
      // Swiped right - show previous image
      prevImage()
    }
  }

  // Reset values
  touchStartX.value = 0
  touchEndX.value = 0
}

// Mouse drag functionality
const handleMouseDown = (e: MouseEvent) => {
  isDragging.value = true
  touchStartX.value = e.clientX
}

const handleMouseMove = (e: MouseEvent) => {
  if (isDragging.value) {
    touchEndX.value = e.clientX
  }
}

const handleMouseUp = () => {
  if (!isDragging.value) return

  const swipeDistance = touchStartX.value - touchEndX.value
  const minSwipeDistance = 50 // Minimum distance for a swipe

  if (Math.abs(swipeDistance) > minSwipeDistance) {
    if (swipeDistance > 0) {
      // Dragged left - show next image
      nextImage()
    } else {
      // Dragged right - show previous image
      prevImage()
    }
  }

  // Reset values
  isDragging.value = false
  touchStartX.value = 0
  touchEndX.value = 0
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

      <div class="px-5 pt-5 flex-shrink-0">
        <p class="mb-3 text-2xl font-semibold leading-5 text-slate-300">
          Jede Menge Bilder zu dieser Location
        </p>
      </div>

      <div class="gallery-container">
        <div class="image-grid">
          <div
            v-for="(image, index) in images"
            :key="image.id"
            class="grid-item"
            @click="openLightbox(index)"
          >
            <img
              :src="STORAGE_BASE_URL + image.path"
              :alt="image.description || image.filename"
              class="grid-image"
            />
            <div class="image-overlay">
              <p v-if="image.description" class="image-caption">
                {{ image.description }}
              </p>
            </div>
          </div>
        </div>
      </div>

      <!-- Lightbox -->
      <div
        v-if="lightboxOpen"
        class="lightbox"
        @click.self="closeLightbox"
        @touchstart="handleTouchStart"
        @touchmove="handleTouchMove"
        @touchend="handleTouchEnd"
        @mousedown="handleMouseDown"
        @mousemove="handleMouseMove"
        @mouseup="handleMouseUp"
        @mouseleave="handleMouseUp"
      >
        <button type="button" class="lightbox-close" @click="closeLightbox">
          <Icon icon="material-symbols:close" width="32" height="32" />
        </button>

        <button type="button" class="lightbox-nav lightbox-prev" @click="prevImage">
          <Icon icon="material-symbols:chevron-left" width="48" height="48" />
        </button>

        <button type="button" class="lightbox-nav lightbox-next" @click="nextImage">
          <Icon icon="material-symbols:chevron-right" width="48" height="48" />
        </button>

        <div class="lightbox-content">
          <div class="lightbox-image-wrapper">
            <img
              :src="STORAGE_BASE_URL + currentImage.path"
              :alt="currentImage.description || currentImage.filename"
              class="lightbox-image"
            />
            <div class="lightbox-caption-overlay">
              <p v-if="currentImage.description" class="lightbox-caption">
                {{ currentImage.description }}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </VueFinalModal>
</template>

<style scoped>
.gallery-container {
  flex: 1;
  overflow-y: auto;
  overflow-x: hidden;
  padding: 0 1.25rem 1.25rem;
}

.image-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
  gap: 1rem;
  width: 100%;
}

.grid-item {
  position: relative;
  width: 100%;
  cursor: pointer;
  overflow: hidden;
  border-radius: 0.5rem;
  background: #2a2a2a;
  border: 2px solid transparent;
  transition: border-color 0.2s ease;
}

.grid-item:hover {
  border-color: var(--color-secondary-500);
}

.grid-image {
  width: 100%;
  height: 250px;
  object-fit: cover;
  display: block;
  transition: transform 0.2s ease;
}

.grid-item:hover .grid-image {
  transform: scale(1.1);
}

.image-overlay {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  background: linear-gradient(to top, rgba(0, 0, 0, 0.8), transparent);
  padding: 0.75rem;
  min-height: 3rem;
  display: flex;
  align-items: flex-end;
}

.image-caption {
  color: white;
  font-size: 0.875rem;
  line-height: 1.25rem;
  margin: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}

/* Lightbox */
.lightbox {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.95);
  z-index: 9999;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 2rem;
}

.lightbox-close {
  position: absolute;
  top: 1rem;
  right: 1rem;
  background: rgba(255, 255, 255, 0.1);
  border: none;
  color: white;
  padding: 0.5rem;
  border-radius: 0.5rem;
  cursor: pointer;
  transition: background 0.2s;
  z-index: 10001;
}

.lightbox-close:hover {
  background: rgba(255, 255, 255, 0.2);
}

.lightbox-nav {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  background: rgba(255, 255, 255, 0.1);
  border: none;
  color: white;
  padding: 1rem;
  border-radius: 0.5rem;
  cursor: pointer;
  transition: background 0.2s;
  z-index: 10001;
}

.lightbox-nav:hover {
  background: rgba(255, 255, 255, 0.2);
}

.lightbox-prev {
  left: 2rem;
}

.lightbox-next {
  right: 2rem;
}

.lightbox-content {
  max-width: 95vw;
  max-height: 95vh;
  display: flex;
  align-items: center;
  justify-content: center;
}

.lightbox-image-wrapper {
  position: relative;
  max-width: 100%;
  max-height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.lightbox-image {
  max-width: 100%;
  max-height: 90vh;
  object-fit: contain;
  border-radius: 0.5rem;
}

.lightbox-caption-overlay {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  background: linear-gradient(to top, rgba(0, 0, 0, 0.9), transparent);
  padding: 1.5rem;
}

.lightbox-caption {
  color: white;
  font-size: 1rem;
  line-height: 1.5rem;
  margin: 0;
  text-align: center;
}
</style>
