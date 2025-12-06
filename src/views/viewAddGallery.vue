<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { useHead } from '@unhead/vue'
import { useUserStore } from '@/stores/userstore'
import { useMapStore } from '@/stores/mapstore'
import FilePondUpload from '@/components/ui/FilePondUpload.vue'
import { useImageUploadModal } from '@/composables/useImageUploadModal'
import type { ProcessedFile } from '@/composables/useImageUpload'

const router = useRouter()
const route = useRoute()
const { t } = useI18n()
const userStore = useUserStore()
const mapStore = useMapStore()

// Location metadata from map store
const locationId = computed(() => mapStore.highlightLocationId)
const locationName = computed(() => {
  // Handle case where mapCategories might not be an array
  if (!mapStore.mapCategories || !Array.isArray(mapStore.mapCategories)) {
    return 'Unknown'
  }

  // Get location name from map data
  return mapStore.mapCategories?.find((c) => c.id === locationId.value)?.name || 'Unknown'
})

const galleryText = ref('')
const isUploading = ref(false)
const uploadError = ref('')
const uploadSuccess = ref(false)

const processedFiles = ref<ProcessedFile[]>([])

const pageTitle = t('pages.addgallery.title')
const pageDescription = t('pages.addgallery.desc')

useHead({
  title: pageTitle,
  htmlAttrs: {
    lang: userStore.getLanguage,
  },
})

const { openImageUploadModal } = useImageUploadModal()

const handleOpenImageUpload = () => {
  openImageUploadModal()
}

const handleFilesSelected = async (files: ProcessedFile[]) => {
  processedFiles.value = files
  // Files are already processed by FilePondUpload
  // They include: file, dimensions, croppedBlob, aspectRatio
  console.log('Selected files:', processedFiles.value)
}

const handleUpload = async (processedFiles: any[]) => {
  if (!locationId.value) {
    uploadError.value = t('addgallery.error.nolocation')
    return
  }

  if (!galleryText.value.trim()) {
    uploadError.value = t('addgallery.error.notext')
    return
  }

  if (processedFiles.length === 0) {
    uploadError.value = t('addgallery.error.noimages')
    return
  }

  isUploading.value = true
  uploadError.value = ''

  try {
    const formData = new FormData()

    // Add location metadata
    formData.append('location_id', locationId.value.toString())
    formData.append('location_name', locationName.value)
    formData.append('text', galleryText.value)
    formData.append('lang', userStore.getLanguage)

    // Add images with metadata
    processedFiles.forEach((fileData, index) => {
      formData.append(`images[${index}][file]`, fileData.croppedBlob, fileData.file.name)
      formData.append(`images[${index}][aspectRatio]`, fileData.aspectRatio)
      formData.append(`images[${index}][originalWidth]`, fileData.dimensions.width)
      formData.append(`images[${index}][originalHeight]`, fileData.dimensions.height)
      formData.append(`images[${index}][order]`, index.toString())
    })

    const response = await fetch(`${import.meta.env.VITE_API_URL}galleryadd`, {
      method: 'POST',
      body: formData,
      headers: {
        Authorization: `Bearer ${userStore.authToken}`,
      },
    })

    if (!response.ok) {
      throw new Error(`Upload failed: ${response.statusText}`)
    }

    uploadSuccess.value = true
    setTimeout(() => {
      router.push({ name: 'Map', params: { lang: userStore.getLanguage } })
    }, 2000)
  } catch (error) {
    uploadError.value = error instanceof Error ? error.message : t('addgallery.error.upload')
    console.error('Upload error:', error)
  } finally {
    isUploading.value = false
  }
}

const handleCancel = () => {
  router.back()
}
</script>

<template>
  <div class="min-h-screen bg-slate-800 text-white p-4 md:p-8">
    <div class="max-w-2xl mx-auto">
      <!-- Header -->
      <div class="mb-8">
        <button
          @click="handleCancel"
          class="text-primary-500 hover:text-primary-400 mb-4 flex items-center gap-2"
        >
          ← {{ t('common.back') }}
        </button>
        <h1 class="text-4xl font-bold mb-2">{{ t('addgallery.title') }}</h1>
        <p class="text-gray-400">
          {{ t('addgallery.subtitle') }}
          <strong>{{ locationName }}</strong>
        </p>
      </div>

      <!-- Form -->
      <form @submit.prevent="handleUpload" class="space-y-8">
        <!-- Images Upload Section -->
        <div class="bg-slate-700 rounded-lg p-6">
          <h2 class="text-xl font-semibold mb-4">{{ t('addgallery.images') }}</h2>
          <p class="text-sm text-gray-400 mb-4">
            {{ t('addgallery.imageinfo') }}
          </p>

          <FilePondUpload
            :max-files="5"
            @files-selected="handleFilesSelected"
            @files-ready="handleUpload"
          />
        </div>

        <!-- Description Text Section -->
        <div class="bg-slate-700 rounded-lg p-6">
          <h2 class="text-xl font-semibold mb-4">{{ t('addgallery.description') }}</h2>

          <textarea
            v-model="galleryText"
            :placeholder="t('addgallery.textplaceholder')"
            class="w-full h-32 bg-slate-600 text-white rounded border border-slate-500 p-4 focus:border-primary-500 focus:outline-none resize-none"
          />

          <p class="text-xs text-gray-400 mt-2">
            {{ galleryText.length }} / 1000 {{ t('common.characters') }}
          </p>
        </div>

        <!-- Error Messages -->
        <div
          v-if="uploadError"
          class="bg-red-900/30 border border-red-600 rounded-lg p-4 text-red-200"
        >
          {{ uploadError }}
        </div>

        <!-- Success Message -->
        <div
          v-if="uploadSuccess"
          class="bg-green-900/30 border border-green-600 rounded-lg p-4 text-green-200"
        >
          {{ t('addgallery.success') }}
        </div>

        <!-- Actions -->
        <div class="flex gap-4 justify-between">
          <button
            type="button"
            @click="handleCancel"
            class="px-6 py-3 rounded-lg border border-gray-500 hover:bg-slate-700 transition-colors"
          >
            {{ t('common.cancel') }}
          </button>

          <button
            type="submit"
            :disabled="isUploading"
            class="px-6 py-3 rounded-lg bg-primary-500 hover:bg-primary-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-semibold flex items-center gap-2"
          >
            <span v-if="isUploading" class="inline-block animate-spin">⟳</span>
            {{ isUploading ? t('common.uploading') : t('common.upload') }}
          </button>
        </div>
      </form>

      <!-- Open Upload Modal Button (for direct image upload) -->
      <div class="mt-8">
        <button
          @click="handleOpenImageUpload"
          class="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition-colors"
        >
          + {{ t('addgallery.addimages') }}
        </button>
      </div>

      <!-- Display uploaded files (optional) -->
      <div v-if="processedFiles.length > 0" class="mt-8 space-y-4">
        <h2 class="text-xl font-semibold">
          {{ t('addgallery.uploadedfiles') }} ({{ processedFiles.length }})
        </h2>
        <div class="grid grid-cols-2 md:grid-cols-3 gap-4">
          <div
            v-for="(file, index) in processedFiles"
            :key="index"
            class="bg-slate-800 rounded-lg p-4"
          >
            <img
              :src="URL.createObjectURL(file.croppedBlob)"
              :alt="`Image ${index + 1}`"
              class="w-full h-32 object-cover rounded-lg mb-2"
            />
            <p class="text-sm text-gray-400">{{ file.aspectRatio }}</p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
