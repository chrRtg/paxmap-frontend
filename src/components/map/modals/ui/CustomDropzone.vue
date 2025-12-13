<script setup lang="ts">
import { ref } from 'vue'
import { useDropZone } from '@vueuse/core'
import type Uppy from '@uppy/core'
import { Icon } from '@iconify/vue'
import { toast } from 'vue3-toastify'
import { useI18n } from 'vue-i18n'

const props = defineProps<{
  uppy: Uppy
}>()

const { t } = useI18n()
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
      console.error(t('imageupload.error.uppy_addfile_error'), e)
    }
  })
  if (added > 0) {
    toast.success(t('imageupload.toast.added_images', { count: added }))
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
        {{ t('imageupload.dropzone.drop_here_or') }}
        <span class="text-primary-500 underline">{{ t('common.browse') }}</span>
      </p>
      <p class="text-xs text-slate-400">
        {{ t('imageupload.dropzone.supported_and_limit', { max: 4 }) }}
      </p>
    </div>
  </div>
</template>
