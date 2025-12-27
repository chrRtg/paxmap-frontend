<script setup lang="ts">
import { ref } from 'vue'
import { Icon } from '@iconify/vue'
import type { UppyFile } from '@uppy/core'
import type Uppy from '@uppy/core'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()
export type Meta = Record<string, unknown>
export type Body = Record<string, unknown>

interface Props {
  files: UppyFile<Meta, Body>[]
  uppy: Uppy
  getFilePreview: (file: UppyFile<Meta, Body>) => string
}

const props = defineProps<Props>()

const emit = defineEmits<{
  removeFile: [fileId: string]
  editFile: [file: UppyFile<Meta, Body>]
  reorder: [files: UppyFile<Meta, Body>[]]
}>()

const draggedIndex = ref<number | null>(null)
const dragOverIndex = ref<number | null>(null)

function handleDragStart(index: number, event: DragEvent) {
  draggedIndex.value = index
  if (event.dataTransfer) {
    event.dataTransfer.effectAllowed = 'move'
  }
}

function handleDragOver(index: number, event: DragEvent) {
  event.preventDefault()
  dragOverIndex.value = index
  if (event.dataTransfer) {
    event.dataTransfer.dropEffect = 'move'
  }
}

function handleDragLeave() {
  dragOverIndex.value = null
}

function handleDrop(dropIndex: number, event: DragEvent) {
  event.preventDefault()

  if (draggedIndex.value === null || draggedIndex.value === dropIndex) {
    draggedIndex.value = null
    dragOverIndex.value = null
    return
  }

  const newFiles = [...props.files]
  const [draggedFile] = newFiles.splice(draggedIndex.value, 1)
  newFiles.splice(dropIndex, 0, draggedFile)

  // Update Uppy's file order
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  props.uppy.setState({ files: Object.fromEntries(newFiles.map((f) => [f.id, f])) } as any)

  // 🔄 Notify parent to refresh its files ref
  emit('reorder', newFiles)

  draggedIndex.value = null
  dragOverIndex.value = null
}

function handleDragEnd() {
  draggedIndex.value = null
  dragOverIndex.value = null
}
</script>

<template>
  <div v-if="files.length > 0" class="mt-4">
    <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
      <div
        v-for="(file, index) in files"
        :key="file.id"
        draggable="true"
        @dragstart="handleDragStart(index, $event)"
        @dragover="handleDragOver(index, $event)"
        @dragleave="handleDragLeave"
        @drop="handleDrop(index, $event)"
        @dragend="handleDragEnd"
        :class="[
          'relative group cursor-move transition-all rounded-lg overflow-hidden',
          draggedIndex === index && 'opacity-50 scale-95',
          dragOverIndex === index && draggedIndex !== index && 'ring-2 ring-primary-500 scale-105',
        ]"
      >
        <!-- Image Preview -->
        <div class="aspect-square bg-neutral-700 relative">
          <img :src="getFilePreview(file)" :alt="file.name" class="w-full h-full object-cover" />

          <!-- Remove Button -->
          <button
            type="button"
            @click.stop="emit('removeFile', file.id)"
            class="absolute top-2 right-2 bg-red-600 hover:bg-red-700 rounded-full w-8 h-8 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
            :title="t('common.remove')"
          >
            <Icon icon="material-symbols:close" width="18" height="18" class="text-white" />
          </button>

          <!-- Edit Crop Button -->
          <button
            type="button"
            @click.stop="emit('editFile', file)"
            class="absolute top-2 left-2 bg-blue-600 hover:bg-blue-700 rounded-full w-8 h-8 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
            :title="t('imageupload.crop.title')"
          >
            <Icon icon="mdi:crop" width="18" height="18" class="text-white" />
          </button>

          <!-- File Info -->
          <div class="absolute bottom-0 left-0 right-0 bg-neutral-900/80 p-2 text-xs text-white">
            <p class="truncate">{{ file.name }}</p>
            <p class="text-gray-400">
              {{ file.meta.aspectRatio }}
              <span v-if="file.meta?.croppedWidth && file.meta?.croppedHeight">
                · {{ file.meta.croppedWidth }}×{{ file.meta.croppedHeight }}
              </span>
            </p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
