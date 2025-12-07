<script setup lang="ts">
import { ref } from 'vue'
import UploadDropzone from '@/components/ui/UploadDropzone.vue'
import ImagePreviewGrid from '@/components/ui/ImagePreviewGrid.vue'
import { useImageUpload } from '@/composables/useImageUpload.ts'
import type { ProcessedFile } from '@/composables/useImageUpload.ts'

interface Props {
  maxFiles?: number
}

const props = withDefaults(defineProps<Props>(), { maxFiles: 5 })

const emit = defineEmits<{
  filesSelected: [files: ProcessedFile[]]
  upload: [files: ProcessedFile[], description: string]
}>()

const groupDescription = ref('')

const { fileInput, processedFiles, handleFileChange, removeFile, reorderFiles } = useImageUpload(
  props.maxFiles,
  (files) => emit('filesSelected', files),
)

function triggerFileInput() {
  fileInput.value?.click()
}

function handleFilesDropped(files: FileList) {
  const event = { target: { files } } as unknown as Event
  handleFileChange(event)
}

function handleUpdateFile(index: number, updates: Partial<ProcessedFile>) {
  Object.assign(processedFiles.value[index], updates)
  emit('filesSelected', [...processedFiles.value])
}

function handleUpload() {
  if (processedFiles.value.length > 0) {
    emit('upload', [...processedFiles.value], groupDescription.value)
  }
}
</script>

<template>
  <div class="galleryimage-wrapper space-y-6">
    <input
      ref="fileInput"
      type="file"
      multiple
      accept="image/jpeg,image/png,image/webp"
      @change="handleFileChange"
      class="hidden"
    />

    <UploadDropzone
      :max-files="maxFiles"
      @click="triggerFileInput"
      @files-dropped="handleFilesDropped"
    />

    <ImagePreviewGrid
      :files="processedFiles"
      @reorder="reorderFiles"
      @remove="removeFile"
      @update="handleUpdateFile"
    />

    <!-- Group Description -->
    <div v-if="processedFiles.length > 0" class="space-y-4">
      <div class="space-y-2">
        <label class="text-sm font-semibold text-gray-300">Group Description (optional):</label>
        <textarea
          v-model="groupDescription"
          placeholder="Add a description for this group of images..."
          rows="3"
          class="w-full px-4 py-3 bg-slate-700 border border-slate-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
        />
      </div>

      <!-- Upload Button -->
      <div class="flex justify-end">
        <button
          @click="handleUpload"
          class="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition-colors"
        >
          Upload {{ processedFiles.length }} Image{{ processedFiles.length > 1 ? 's' : '' }}
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.galleryimage-wrapper {
  font-family: inherit;
}
</style>
