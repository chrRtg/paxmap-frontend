<!-- eslint-disable @typescript-eslint/no-explicit-any -->
<script setup lang="ts">
import { ref } from 'vue'
import { VueFinalModal } from 'vue-final-modal'
import { Icon } from '@iconify/vue'
import { Dropzone, UploadButton, UppyContextProvider } from '@uppy/vue'
import { useImageUploadWithUppy } from './composables/useImageUploadWithUppy'
import ImageFileGrid from './ui/ImageFileGrid.vue'
import ImageCropDialog from './ui/ImageCropDialog.vue'
import type { UppyFile } from '@uppy/core'

const props = defineProps<{
  modelValue?: boolean
  displayDirective?: any
}>()

const emit = defineEmits<{
  'update:modelValue': [val: boolean]
  close: []
  closed: []
  opened: []
}>()

const { uppy, files, removeFile, getFilePreview, getOriginalPreview } = useImageUploadWithUppy()

const cropFile = ref<UppyFile | null>(null)
const cropSrc = ref('')
const cropVisible = ref(false)

function openCrop(file: UppyFile) {
  cropFile.value = file
  // ✅ use the original image, not the already-cropped one
  cropSrc.value = getOriginalPreview(file)
  cropVisible.value = true
}

function closeCrop() {
  cropVisible.value = false
  cropFile.value = null
}

function applyCrop(blob: Blob, meta: { width: number; height: number; aspectRatio: string }) {
  if (!cropFile.value) return
  const file = cropFile.value

  // Update file data & meta
  uppy.value.setFileState(file.id, {
    data: blob,
    size: blob.size,
    meta: {
      ...file.meta,
      aspectRatio: meta.aspectRatio,
      croppedWidth: meta.width,
      croppedHeight: meta.height,
    },
  })

  // Update preview
  const previewURL = URL.createObjectURL(blob)
  uppy.value.setFileState(file.id, { preview: previewURL })

  // ✅ Refresh files so FileGrid sees the updated file
  files.value = uppy.value.getFiles()

  closeCrop()
}

function handleReorder(newFiles: any) {
  files.value = newFiles
}
</script>

<template>
  <VueFinalModal
    class="flex justify-center items-center"
    :model-value="props.modelValue"
    :display-directive="props.displayDirective"
    @update:model-value="(val) => emit('update:modelValue', val)"
    @close="emit('close')"
    @closed="emit('closed')"
    @opened="emit('opened')"
  >
    <div
      class="relative text-white bg-neutral-800 rounded-lg w-[90vh] shadow max-h-[90vh] flex flex-col"
    >
      <button
        type="button"
        class="absolute top-2 right-2 z-10 text-gray-400 bg-neutral-600 hover:bg-neutral-700 hover:text-white rounded-lg text-sm p-1.5 inline-flex items-center popup-close"
        @click="emit('update:modelValue', false)"
      >
        <Icon icon="material-symbols:close" width="24" height="24" />
        <span class="sr-only">{{ $t('message.close_modal') }}</span>
      </button>

      <div class="p-5 flex-shrink-0">
        <p class="mb-3 text-2xl font-semibold leading-5 text-slate-300">Add Images</p>
        <p class="text-sm text-gray-400">Category - Locationtype on Map (at server)</p>
      </div>

      <UppyContextProvider :uppy="uppy">
        <main class="p-5 flex-1 overflow-y-auto">
          <article class="pr-2 mb-5">
            <Dropzone />

            <ImageFileGrid
              :files="files"
              :uppy="uppy"
              :get-file-preview="getFilePreview"
              @remove-file="removeFile"
              @edit-file="openCrop"
              @reorder="handleReorder"
            />
          </article>

          <UploadButton />
        </main>
      </UppyContextProvider>
      <div class="text-xs text-neutral-300 m-2 p-2 bg-neutral-700">
        You can also paste images from clipboard (Ctrl+V / Cmd+V). &nbsp; Images are auto-cropped;
        you can adjust crop & ratio manually.&nbsp;Drag images to reorder them.
      </div>
    </div>
  </VueFinalModal>

  <ImageCropDialog
    :visible="cropVisible"
    :file="cropFile"
    :src="cropSrc"
    @close="closeCrop"
    @apply="applyCrop"
  />
</template>

<style src="@uppy/vue/css/style.css"></style>

<style scoped>
::-webkit-scrollbar {
  width: 8px;
}

::-webkit-scrollbar-track {
  background: transparent;
}

::-webkit-scrollbar-thumb {
  background-color: var(--color-primary-500);
  border-radius: 20px;
  border: transparent;
}

/* Firefox scrollbar */
* {
  scrollbar-width: thin;
  scrollbar-color: var(--color-primary-500) transparent;
}
</style>
