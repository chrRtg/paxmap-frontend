<script setup lang="ts">
import { ref } from 'vue'
import { toast } from 'vue3-toastify'
import { Icon } from '@iconify/vue'
import ImageCropEditor from './ImageCropEditor.vue'
import { createObjectURL, type AspectRatio } from '@/composables/useImageCrop'
import type { ProcessedFile } from '@/composables/useImageUpload.ts'

interface Props {
  files: ProcessedFile[]
}
defineProps<Props>()

const emit = defineEmits<{
  reorder: [fromIndex: number, toIndex: number]
  remove: [index: number]
  update: [index: number, updates: Partial<ProcessedFile>]
}>()

const draggedIndex = ref<number | null>(null)
const dragOverIndex = ref<number | null>(null)
const editingIndex = ref<number | null>(null)

function handleDragStart(index: number) {
  draggedIndex.value = index
}
function handleDragOver(index: number, event: DragEvent) {
  event.preventDefault()
  dragOverIndex.value = index
}
function handleDragLeave() {
  dragOverIndex.value = null
}
function handleDrop(dropIndex: number) {
  if (draggedIndex.value === null || draggedIndex.value === dropIndex) {
    draggedIndex.value = null
    dragOverIndex.value = null
    return
  }
  emit('reorder', draggedIndex.value, dropIndex)
  draggedIndex.value = null
  dragOverIndex.value = null
}
function handleDragEnd() {
  draggedIndex.value = null
  dragOverIndex.value = null
}

function openCropEditor(index: number) {
  editingIndex.value = index
}

function closeCropEditor() {
  editingIndex.value = null
}

async function handleCropApply(croppedBlob: Blob, aspectRatio: AspectRatio) {
  if (editingIndex.value === null) return

  const img = new Image()
  img.onload = () => {
    emit('update', editingIndex.value!, {
      croppedBlob,
      aspectRatio,
      dimensions: { width: img.width, height: img.height },
    })
    toast.success('Crop applied successfully')
    closeCropEditor()
  }

  img.src = createObjectURL(croppedBlob)
}
</script>

<template>
  <div v-if="files.length > 0">
    <p class="text-sm text-gray-400 mb-4">Drag images to reorder them</p>
    <div class="grid grid-cols-2 md:grid-cols-3 gap-4">
      <div
        v-for="(file, index) in files"
        :key="`${file.file.name}-${index}`"
        draggable="true"
        @dragstart="handleDragStart(index)"
        @dragover="handleDragOver(index, $event)"
        @dragleave="handleDragLeave"
        @drop="handleDrop(index)"
        @dragend="handleDragEnd"
        :class="[
          'relative group cursor-move transition-all',
          draggedIndex === index && 'opacity-50 scale-95',
          dragOverIndex === index && draggedIndex !== index && 'ring-2 ring-primary-500 scale-105',
        ]"
      >
        <img
          :src="createObjectURL(file.croppedBlob)"
          :alt="file.file.name"
          class="w-full h-48 rounded-lg border-2 border-slate-500 object-cover"
        />
        <div
          class="absolute bottom-0 left-0 right-0 bg-neutral-900/65 rounded-b-lg p-2 text-xs text-white"
        >
          <p class="truncate">{{ file.file.name }}</p>
          <p>
            {{ file.aspectRatio }} &nbsp; / &nbsp; {{ file.dimensions.width }} ×
            {{ file.dimensions.height }}
          </p>
        </div>

        <div
          class="absolute top-2 left-2 bg-black/70 rounded-full w-8 h-8 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity text-white"
        >
          <Icon icon="mdi:drag" width="24" height="24" />
        </div>

        <!-- Edit Crop Button -->
        <button
          type="button"
          @click.stop="openCropEditor(index)"
          class="absolute top-12 left-2 bg-blue-600 hover:bg-blue-700 rounded-full w-8 h-8 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity text-white font-bold"
          title="Edit crop"
        >
          <Icon icon="zondicons:edit-cut" width="20" height="20" />
        </button>

        <!-- Remove Button -->
        <button
          type="button"
          @click.stop="emit('remove', index)"
          class="absolute top-2 right-2 bg-red-600 hover:bg-red-700 rounded-full w-8 h-8 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity text-white font-bold"
        >
          ✕
        </button>
      </div>
    </div>

    <!-- Crop Editor Modal -->
    <ImageCropEditor
      v-if="editingIndex !== null"
      :file="files[editingIndex]"
      :is-open="editingIndex !== null"
      @close="closeCropEditor"
      @apply="handleCropApply"
    />
  </div>
</template>
