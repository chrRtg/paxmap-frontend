<!-- eslint-disable @typescript-eslint/no-explicit-any -->
<script setup lang="ts">
import { ref, watch } from 'vue'
import { useMapStore } from '@/stores/mapstore'
import { useUserStore } from '@/stores/userstore'
import { VueFinalModal } from 'vue-final-modal'
import { Icon } from '@iconify/vue'
import { UploadButton, UppyContextProvider } from '@uppy/vue'
import { toast } from 'vue3-toastify'
import { useImageUploadWithUppy } from './composables/useImageUploadWithUppy'
import { useMapCRUDComposable } from '@/components/map/useMapCRUD.js'
import ImageFileGrid from './ui/ImageFileGrid.vue'
import ImageCropDialog from './ui/ImageCropDialog.vue'
import CustomDropzone from './ui/CustomDropzone.vue'
import i18n from '@/i18n'

import type { UppyFile } from '@uppy/core'

const props = defineProps<{
  modelValue?: boolean
  displayDirective?: any
  locationPdId?: number
}>()

// two root nodes: forward the listeners useModal() adds to the modal itself
defineOptions({ inheritAttrs: false })

const emit = defineEmits<{
  'update:modelValue': [val: boolean]
  close: []
  closed: []
  opened: []
}>()

const { uppy, files, removeFile, getFilePreview, getOriginalPreview } = useImageUploadWithUppy()
const userStore = useUserStore()
const mapStore = useMapStore()
const { updateSingleLocation } = useMapCRUDComposable()
const cropFile = ref<UppyFile<any, any> | null>(null)
const cropSrc = ref('')
const cropVisible = ref(false)
const description = ref('')
const categoryOptions = ['architecture', 'clan', 'combat', 'nature', 'gathering', 'other']
const selectedCategories = ref<string[]>([])
const categoryIdMap: Record<string, number> = {
  architecture: 1,
  clan: 2,
  combat: 3,
  nature: 4,
  gathering: 100,
  other: 99,
}

// Send UserID as meta to server
uppy.value.setMeta({
  user_id: (userStore.user as any)?.id,
  pdlocation_id: props.locationPdId,
  pdserver_id: userStore.server.id,
})

// Handle successful upload completion
uppy.value.on('complete', (result) => {
  if (result.successful && result.successful.length > 0) {
    if (props.locationPdId !== undefined) {
      updateSingleLocation(props.locationPdId) // Refresh location data to show new images
    }
    toast.success(i18n.global.t('imageupload.toast.upload_successful'))
    // Close modal after successful upload
    emit('update:modelValue', false)
  }
})

// Watch description changes and update meta
watch(description, (val) => {
  uppy.value.setMeta({ description: val })
})

// Watch selected categories and update meta
watch(
  selectedCategories,
  (val) => {
    const ids = val
      .map((slug) => categoryIdMap[slug])
      .filter((id): id is number => typeof id === 'number')

    // Send as array in form-data using bracket notation
    const meta: Record<string, number> = {}
    ids.forEach((id, i) => {
      meta[`pdgallerycategory_id[${i}]`] = id
    })
    uppy.value.setMeta(meta)
  },
  { deep: true },
)

/**
 * Open crop dialog
 * @param file
 */
function openCrop(file: UppyFile<any, any>) {
  cropFile.value = file
  // ✅ use the original image, not the already-cropped one
  cropSrc.value = getOriginalPreview(file)
  cropVisible.value = true
}

/**
 * Close crop dialog
 */
function closeCrop() {
  cropVisible.value = false
  cropFile.value = null
}

/**
 * Apply cropped image
 * @param blob
 * @param meta
 */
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

/**
 * Handle reordering of files
 * @param newFiles
 */
function handleReorder(newFiles: any) {
  files.value = newFiles
}

/**
 *  Handle click on UploadButton when in 'complete' or 'error' state
 * @param e
 */
function onClickUploadDoneOrError(e: MouseEvent) {
  const target = e.target as HTMLElement | null
  if (!target) return
  const button = target.closest(
    "button[data-uppy-element='upload-button']",
  ) as HTMLButtonElement | null
  if (!button) return
  const state = button.getAttribute('data-state')
  if (state === 'complete' || state === 'error') {
    emit('update:modelValue', false)
  }
}

/**
 * Get category name by location PD ID
 * @param locId
 */
function getCategoryNameByLocationId(locId: number | undefined) {
  if (!locId) return ''
  const loc = mapStore.mapDataFlat[locId] as { cat_name?: string } | undefined
  return loc?.cat_name || ''
}
</script>

<template>
  <VueFinalModal
    v-bind="$attrs"
    class="flex justify-center items-center"
    :model-value="props.modelValue"
    :display-directive="props.displayDirective"
    @update:model-value="(val) => emit('update:modelValue', val)"
    @close="emit('close')"
    @closed="emit('closed')"
    @opened="emit('opened')"
  >
    <div
      class="relative text-white bg-neutral-800 rounded-lg w-[80vw] shadow max-h-[95vh] flex flex-col"
    >
      <button
        type="button"
        class="absolute top-2 right-2 z-10 text-gray-400 bg-neutral-600 hover:bg-neutral-700 hover:text-white rounded-lg text-sm p-1.5 inline-flex items-center popup-close"
        @click="emit('update:modelValue', false)"
      >
        <Icon icon="material-symbols:close" width="24" height="24" />
        <span class="sr-only">{{ $t('message.close_modal') }}</span>
      </button>

      <div class="px-5 pt-5 flex-shrink-0">
        <p class="mb-3 text-2xl font-semibold leading-5 text-slate-300">
          {{ $t('imageupload.add_images') }}
        </p>
        <p class="text-sm text-gray-400">
          {{
            $t('imageupload.category_server', {
              category: getCategoryNameByLocationId(props.locationPdId),
              server: userStore.server.name,
            })
          }}
        </p>
      </div>

      <UppyContextProvider :uppy="uppy as any">
        <main class="p-5 flex-1 overflow-y-auto">
          <article class="pr-2 mb-5">
            <!-- Replace default Dropzone -->
            <CustomDropzone :uppy="uppy as any" />

            <ImageFileGrid
              :files="files as any"
              :uppy="uppy as any"
              :get-file-preview="getFilePreview"
              @remove-file="removeFile"
              @edit-file="openCrop"
              @reorder="handleReorder"
            />
          </article>

          <div
            v-if="files && files.length"
            class="px-1 mb-5 flex flex-col gap-4 lg:flex-row lg:items-stretch"
          >
            <div class="w-full lg:w-1/3 lg:max-w-sm flex flex-col">
              <p class="block text-sm text-gray-300 mb-1">
                {{ $t('imageupload.category_heading') }}
              </p>
              <section class="rounded-md bg-neutral-700 p-3 text-neutral-100 flex-1">
                <div class="space-y-2">
                  <label
                    v-for="option in categoryOptions"
                    :key="option"
                    class="flex items-start gap-2 text-sm"
                  >
                    <input
                      v-model="selectedCategories"
                      type="checkbox"
                      :value="option"
                      class="mt-0.5 h-4 w-4 rounded border-neutral-500 bg-neutral-800 text-primary-500 focus:ring-primary-500"
                    />
                    <span>
                      {{ $t(`imageupload.categories.${option}`) }}
                      <span v-if="option === 'other'" class="block text-xs text-neutral-300">{{
                        $t('imageupload.categories.other_hint')
                      }}</span>
                    </span>
                  </label>
                </div>
              </section>
            </div>

            <section class="w-full lg:w-2/3 flex flex-col">
              <label for="image-desc" class="block text-sm text-gray-300 mb-1">{{
                $t('imageupload.description')
              }}</label>
              <textarea
                id="image-desc"
                v-model="description"
                class="w-full flex-1 rounded-md bg-neutral-700 text-neutral-100 p-2 outline-none focus:ring-2 focus:ring-primary-500 placeholder:text-neutral-400 resize-none"
                :placeholder="$t('imageupload.description_placeholder')"
              />
            </section>
          </div>

          <div @click="onClickUploadDoneOrError">
            <UploadButton />
          </div>
        </main>
      </UppyContextProvider>
      <div class="text-xs text-neutral-300 m-2 p-2 bg-neutral-700">
        {{ $t('imageupload.hint') }}
      </div>
    </div>
  </VueFinalModal>

  <ImageCropDialog
    :visible="cropVisible"
    :file="cropFile as any"
    :src="cropSrc"
    @close="closeCrop"
    @apply="applyCrop"
  />
</template>

<style src="@uppy/vue/css/style.css"></style>

<style>
button[data-uppy-element='upload-button'] {
  background-color: var(--color-primary-600);
  color: white;
  border-radius: 0.375rem;
  padding: 0.5rem 1.25rem;
}
button[data-uppy-element='upload-button']:hover {
  background-color: var(--color-primary-900);
}

button[data-uppy-element='upload-button'][data-state='init'] {
  background-color: var(--color-slate-600);
}
button[data-uppy-element='upload-button'][data-state='init']:hover {
  background-color: var(--color-slate-900);
}

button[data-uppy-element='upload-button'][data-state='uploading'] {
  background-color: #0e1de9;
  cursor: progress;
}
button[data-uppy-element='upload-button'][data-state='complete'] {
  background-color: #218231;
  cursor: progress;
}

button[data-uppy-element='upload-button'][data-state='error'] {
  background-color: #dc2626;
}
</style>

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
