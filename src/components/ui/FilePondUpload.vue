<script setup lang="ts">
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
}>()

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
</script>

<template>
  <div class="filepond-wrapper space-y-6">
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
  </div>
</template>

<style scoped>
.filepond-wrapper {
  font-family: inherit;
}
</style>
