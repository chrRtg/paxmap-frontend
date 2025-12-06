<script setup lang="ts">
import { useModal } from 'vue-final-modal'
import FilePondUpload from '@/components/ui/FilePondUpload.vue'
import type { ProcessedFile } from '@/composables/useImageUpload'

const props = withDefaults(
  defineProps<{
    onDone?: (files: ProcessedFile[]) => void
    onCancel?: () => void
  }>(),
  {
    onDone: undefined,
    onCancel: undefined,
  },
)

const { close } = useModal()

function handleFilesSelected(files: ProcessedFile[]) {
  props.onDone?.(files)
  close()
}

function handleClose() {
  props.onCancel?.()
  close()
}
</script>

<template>
  <div
    class="fixed inset-0 bg-black/50 z-[9999] pointer-events-auto flex items-center justify-center p-4"
    @click.self="handleClose"
  >
    <div class="bg-slate-800 rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
      <!-- Header -->
      <div
        class="sticky top-0 bg-slate-800 border-b border-slate-700 p-6 flex justify-between items-center"
      >
        <h2 class="text-2xl font-bold text-white">Add Images to Gallery</h2>
        <button @click="handleClose" class="text-gray-400 hover:text-white text-2xl leading-none">
          ×
        </button>
      </div>

      <!-- Content -->
      <div class="p-6">
        <FilePondUpload :max-files="5" @files-selected="handleFilesSelected" />
      </div>
    </div>
  </div>
</template>

<style scoped>
/* Modal backdrop click to close can be handled by vue-final-modal */
</style>
