<script setup lang="ts">
import { ref } from 'vue'
import { useDropZone } from '@vueuse/core'
import type Uppy from '@uppy/core'
import { Icon } from '@iconify/vue'
import { toast } from 'vue3-toastify'

const props = defineProps<{
  uppy: Uppy
}>()

const fileInput = ref<HTMLInputElement | null>(null)
const zoneRef = ref<HTMLElement | null>(null)

function addFilesToUppy(fileList: FileList | File[]) {
  const files = Array.from(fileList)
  let added = 0
  files.forEach((f) => {
    if (!f.type.startsWith('image/')) return
    try {
      props.uppy.addFile({
        name: f.name,
        type: f.type,
        data: f,
        source: 'dropzone',
      })
      added++
    } catch (e) {
      console.error('uppy.addFile error', e)
    }
  })
  if (added > 0) {
    toast.success(`Added ${added} image${added > 1 ? 's' : ''}`)
  }
}

function onDrop(files: File[] | null) {
  if (!files || files.length === 0) return
  addFilesToUppy(files)
}

const { isOverDropZone } = useDropZone(zoneRef, {
  onDrop,
})

function triggerBrowse() {
  fileInput.value?.click()
}

function handleFileChange(e: Event) {
  const input = e.target as HTMLInputElement
  if (input.files && input.files.length) {
    addFilesToUppy(input.files)
    input.value = '' // reset
  }
}
</script>

<template>
  <div
    ref="zoneRef"
    class="relative border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors"
    :class="
      isOverDropZone
        ? 'border-secondary-700 bg-secondary-900/10'
        : 'border-slate-600 bg-slate-800/40'
    "
    @click="triggerBrowse"
  >
    <input
      ref="fileInput"
      type="file"
      accept="image/*"
      multiple
      class="hidden"
      @change="handleFileChange"
    />

    <div class="flex flex-col items-center gap-2 select-none">
      <Icon icon="mdi:image-multiple" width="36" height="36" class="text-slate-300" />
      <p class="text-slate-200">
        Drop images here or <span class="text-primary-500 underline">browse</span>
      </p>
      <p class="text-xs text-slate-400">Supported: PNG, JPEG, WebP · Max 4 images</p>
    </div>
  </div>
</template>
