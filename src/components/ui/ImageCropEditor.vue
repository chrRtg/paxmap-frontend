<script setup lang="ts">
import { ref, computed } from 'vue'
import { Cropper } from 'vue-advanced-cropper'
import 'vue-advanced-cropper/dist/style.css'
import type { ProcessedFile } from '@/composables/useImageUpload'
import type { AspectRatio } from '@/composables/useImageCrop'
import { createObjectURL } from '@/composables/useImageCrop'

interface Props {
  file: ProcessedFile
  isOpen: boolean
}

const props = defineProps<Props>()

const emit = defineEmits<{
  close: []
  apply: [croppedBlob: Blob, aspectRatio: AspectRatio]
}>()

const cropper = ref()
const selectedRatio = ref<AspectRatio>(props.file.aspectRatio)

const aspectRatioMap: Record<AspectRatio, number> = {
  '1:1': 1,
  '4:3': 4 / 3,
  '3:4': 3 / 4,
}

const ratioOptions: { value: AspectRatio; label: string }[] = [
  { value: '1:1', label: 'Square (1:1)' },
  { value: '4:3', label: 'Landscape (4:3)' },
  { value: '3:4', label: 'Portrait (3:4)' },
]

const canvasAspectRatio = computed(() => aspectRatioMap[selectedRatio.value])

function zoomIn() {
  if (cropper.value) {
    cropper.value.zoom(1.2)
  }
}

function zoomOut() {
  if (cropper.value) {
    cropper.value.zoom(0.8)
  }
}

function reset() {
  if (cropper.value) {
    cropper.value.reset()
  }
}

async function applyCrop() {
  if (!cropper.value) return

  const canvas = cropper.value.getCanvas()
  canvas.toBlob(
    (blob: Blob) => {
      emit('apply', blob, selectedRatio.value)
    },
    'image/jpeg',
    0.95,
  )
}

function handleClose() {
  emit('close')
}
</script>

<template>
  <div v-if="isOpen" class="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4">
    <div class="bg-slate-800 rounded-lg p-6 max-w-4xl w-full space-y-6">
      <!-- Header -->
      <div class="flex justify-between items-center">
        <h3 class="text-2xl font-bold text-white">Crop Image</h3>
        <button @click="handleClose" class="text-gray-400 hover:text-white text-2xl leading-none">
          ×
        </button>
      </div>

      <!-- Aspect Ratio Selector -->
      <div class="space-y-2">
        <label class="text-sm text-gray-400">Aspect Ratio:</label>
        <div class="flex gap-2">
          <button
            v-for="option in ratioOptions"
            :key="option.value"
            @click="selectedRatio = option.value"
            :class="[
              'px-4 py-2 rounded-lg font-semibold transition-colors',
              selectedRatio === option.value
                ? 'bg-blue-600 text-white'
                : 'bg-slate-700 text-gray-300 hover:bg-slate-600',
            ]"
          >
            {{ option.label }}
          </button>
        </div>
      </div>

      <!-- Cropper with Controls -->
      <div class="cropper-container">
        <!-- Controls -->
        <div class="cropper-controls">
          <button @click="zoomIn" title="Zoom In" class="control-button">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M12 6v6m0 0v6m0-6h6m0 0h6m-18 0a9 9 0 1118 0 9 9 0 01-18 0z"
              />
            </svg>
          </button>

          <button @click="zoomOut" title="Zoom Out" class="control-button">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 12H4" />
            </svg>
          </button>

          <div class="control-divider"></div>

          <button @click="reset" title="Reset" class="control-button">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
              />
            </svg>
          </button>
        </div>

        <!-- Cropper -->
        <div class="cropper-wrapper">
          <Cropper
            ref="cropper"
            :src="createObjectURL(props.file.file)"
            :stencil-props="{
              aspectRatio: canvasAspectRatio,
            }"
            :canvas="{ minHeight: 500, maxHeight: 700 }"
            :auto-zoom="true"
            image-restriction="stencil"
          />
        </div>
      </div>

      <!-- Actions -->
      <div class="flex gap-4 justify-end">
        <button
          @click="handleClose"
          class="px-6 py-2 rounded-lg border border-gray-500 hover:bg-slate-700 text-white transition-colors"
        >
          Cancel
        </button>
        <button
          @click="applyCrop"
          class="px-6 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-semibold transition-colors"
        >
          Apply Crop
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.cropper-container {
  display: flex;
  gap: 1rem;
}

.cropper-controls {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  background: rgb(30 41 59);
  border-radius: 0.5rem;
  padding: 0.75rem;
  height: fit-content;
}

.control-button {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0.5rem;
  border-radius: 0.375rem;
  background: rgb(71 85 105);
  color: rgb(226 232 240);
  border: none;
  cursor: pointer;
  transition: all 0.2s ease;
  width: 40px;
  height: 40px;
}

.control-button:hover {
  background: rgb(59 130 246);
  color: white;
  transform: scale(1.05);
}

.control-button:active {
  transform: scale(0.95);
}

.control-divider {
  width: 100%;
  height: 1px;
  background: rgb(71 85 105);
}

.cropper-wrapper {
  background: rgb(15 23 42);
  border-radius: 0.5rem;
  overflow: hidden;
  flex: 1;
  height: 500px;
}

:deep(.vue-advanced-cropper) {
  width: 100%;
  height: 100%;
}

:deep(.vue-advanced-cropper__image) {
  width: 100%;
  height: 100%;
}

:deep(.vue-advanced-cropper__canvas) {
  background: rgb(15 23 42);
  width: 100%;
  height: 100%;
}

:deep(.vue-advanced-cropper__background) {
  background: rgb(15 23 42);
}

:deep(.vue-advanced-cropper__stencil) {
  color: rgba(255, 255, 255, 0.5);
}

:deep(.vue-advanced-cropper__grid) {
  color: rgba(255, 255, 255, 0.2);
}

:deep(.vue-advanced-cropper__handlers) {
  color: rgb(59 130 246);
}

:deep(.vue-advanced-cropper__handler) {
  border-color: rgb(59 130 246);
  background: rgb(59 130 246);
}
</style>
