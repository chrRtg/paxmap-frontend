<script setup lang="ts">
import { ref, computed } from 'vue'
import { Icon } from '@iconify/vue'
import { Cropper } from 'vue-advanced-cropper'
import type { UppyFile } from '@uppy/core'
import { useI18n } from 'vue-i18n'
import 'vue-advanced-cropper/dist/style.css'

const { t } = useI18n()
export type Meta = Record<string, unknown>
export type Body = Record<string, unknown>

const props = defineProps<{
  file: UppyFile<Meta, Body> | null
  visible: boolean
  src: string
}>()

const emit = defineEmits<{
  close: []
  apply: [blob: Blob, meta: { width: number; height: number; aspectRatio: string }]
}>()

const aspect = ref<'1:1' | '16:9' | '3:4'>('1:1')
const cropperRef = ref<InstanceType<typeof Cropper> | null>(null)

const aspectValue = computed(() => {
  if (aspect.value === '1:1') return 1
  if (aspect.value === '16:9') return 16 / 9
  return 3 / 4
})

function zoomIn() {
  if (cropperRef.value) {
    cropperRef.value.zoom(1.2)
  }
}

function zoomOut() {
  if (cropperRef.value) {
    cropperRef.value.zoom(0.8)
  }
}

function reset() {
  if (cropperRef.value) {
    cropperRef.value.reset()
  }
}

async function handleApply() {
  const cropper = cropperRef.value
  const result = cropper?.getResult()
  if (!result?.canvas) return

  const { width, height } = result.canvas
  result.canvas.toBlob(
    (blob) => {
      if (blob) {
        emit('apply', blob, { width, height, aspectRatio: aspect.value })
      }
    },
    props.file?.type || 'image/jpeg',
    0.95,
  )
}

function handleClose() {
  emit('close')
}
</script>

<template>
  <div
    v-if="visible"
    class="fixed inset-0 bg-black/80 z-[10000] flex items-center justify-center p-4"
  >
    <div class="bg-neutral-800 rounded-lg p-4 w-[90vw] h-[90vh] space-y-6">
      <!-- Header -->
      <div class="flex justify-between items-center">
        <h3 class="text-2xl font-bold text-white">{{ t('imageupload.crop.title') }}</h3>

        <button
          @click="handleClose"
          class="text-gray-400 bg-neutral-600 hover:bg-neutral-700 hover:text-white rounded-lg text-sm p-1.5 ml-auto inline-flex items-center"
        >
          <Icon icon="mdi:close" width="24" height="24" />
        </button>
      </div>

      <!-- Aspect Ratio Selector -->
      <div class="space-y-2">
        <label class="text-sm text-gray-400">{{ t('imageupload.crop.aspect_ratio') }}</label>
        <div class="flex gap-2">
          <button
            v-for="opt in ['1:1', '16:9', '3:4']"
            :key="opt"
            class="px-3 py-1 rounded text-white"
            :class="aspect === opt ? 'bg-primary-500' : 'bg-secondary-600 hover:bg-secondary-800'"
            @click="aspect = opt as any"
          >
            {{ opt }}
          </button>
        </div>
      </div>

      <!-- Cropper with Controls -->
      <div class="cropper-container">
        <!-- Controls -->
        <div class="cropper-controls">
          <button @click="zoomIn" :title="t('imageupload.crop.zoom_in')" class="control-button">
            <Icon icon="uil:plus" width="24" height="24" />
          </button>

          <button @click="zoomOut" :title="t('imageupload.crop.zoom_out')" class="control-button">
            <Icon icon="uil:minus" width="24" height="24" />
          </button>

          <div class="control-divider"></div>

          <button @click="reset" :title="t('imageupload.crop.reset_zoom')" class="control-button">
            <Icon icon="subway:fullscreen" width="24" height="24" />
          </button>
        </div>

        <!-- Cropper -->
        <div class="cropper-wrapper">
          <Cropper
            ref="cropperRef"
            :src="src"
            :stencil-props="{ aspectRatio: aspectValue }"
            :auto-zoom="false"
            :move-image="true"
            image-restriction="stencil"
            class="bg-slate-800 rounded"
          />
        </div>
      </div>

      <!-- Actions -->
      <div class="flex gap-4 justify-end">
        <button
          @click="handleClose"
          class="flex items-center font-medium text-white px-4 py-2 bg-slate-600 hover:bg-slate-900 focus:outline-none rounded-lg mt-2"
        >
          {{ $t('common.cancel') }}
        </button>
        <button
          @click="handleApply"
          class="flex items-center font-medium text-white px-4 py-2 bg-primary-600 hover:bg-primary-800 focus:outline-none rounded-lg mt-2"
        >
          {{ $t('imageupload.crop.title') }}
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.cropper-container {
  display: flex;
  gap: 2rem;
}

.cropper-controls {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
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
  height: 60vh;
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
