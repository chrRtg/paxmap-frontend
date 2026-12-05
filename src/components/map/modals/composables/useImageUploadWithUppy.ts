import { computed, ref, watch, onMounted, onUnmounted } from 'vue'
import { getXsrfToken, refreshCsrfCookie } from '@/lib/api'
import Uppy from '@uppy/core'
import XHRUpload from '@uppy/xhr-upload'
import type { UppyFile } from '@uppy/core'
import { toast } from 'vue3-toastify'
import { cropImageToRatio } from './useImageCrop'
import i18n from '@/i18n'

export type Meta = Record<string, unknown>
export type Body = Record<string, unknown>

const MAX_FILES = 4
const originalBlobMap = new Map<string, Blob>()
const originalUrlMap = new Map<string, string>()

function ensureOriginalStored(file: UppyFile<Meta, Body>) {
  if (!originalBlobMap.has(file.id)) {
    const blob = file.data as Blob
    originalBlobMap.set(file.id, blob)
    const url = URL.createObjectURL(blob)
    originalUrlMap.set(file.id, url)
  }
}

export function useImageUploadWithUppy() {
  const uppy = computed(() => {
    const instance = new Uppy<Meta, Body>({
      debug: false, // enable internal console debug
      restrictions: {
        maxNumberOfFiles: MAX_FILES,
        allowedFileTypes: ['image/*'],
      },
      autoProceed: false,
    }).use(XHRUpload, {
      endpoint: `${import.meta.env.VITE_API_URL}pdgallery`,
      method: 'POST',
      formData: true,
      fieldName: 'file',
      bundle: false,
      withCredentials: true, // send the session cookie
      headers: () => ({
        Accept: 'application/json',
        'X-XSRF-TOKEN': getXsrfToken(),
      }),
    })
    // XHRUpload does not go through apiFetch, so get a current token beforehand
    instance.addPreProcessor(() => refreshCsrfCookie())
    return instance
  })

  const files = ref<UppyFile<Meta, Body>[]>([])

  // if all uploads and retrys are done we look for errors and show them as as summary to the user
  uppy.value.on('complete', (result) => {
    if (result.failed && result.failed.length > 0) {
      toast.error(
        i18n.global.t('imageupload.toast.upload_failed_summary', {
          count: result.failed.length,
        }),
        { autoClose: 10000 },
      )
    }
  })

  // if a single file upload fails we show the error right away
  uppy.value.on('upload-error', (file, error) => {
    const typedFile = file as UppyFile<Meta, Body>
    toast.error(
      i18n.global.t('imageupload.toast.upload_failed', {
        file: typedFile.name,
        error: error.message,
      }),
      { autoClose: 10000 },
    )
  })

  // Auto-crop image when added
  async function autoCropImage(file: UppyFile<Meta, Body>) {
    ensureOriginalStored(file)
    try {
      const blob = file.data as Blob
      const cropResult = await cropImageToRatio(blob, file.type || 'image/jpeg')

      // Update file in Uppy
      uppy.value.setFileState(file.id, {
        data: cropResult.croppedBlob,
        size: cropResult.croppedBlob.size,
        meta: {
          ...file.meta,
          aspectRatio: cropResult.aspectRatio,
          originalWidth: cropResult.originalWidth,
          originalHeight: cropResult.originalHeight,
          croppedWidth: cropResult.croppedWidth,
          croppedHeight: cropResult.croppedHeight,
        },
      })

      // Update preview
      const previewURL = URL.createObjectURL(cropResult.croppedBlob)
      uppy.value.setFileState(file.id, {
        preview: previewURL,
      })
    } catch (error) {
      console.error(i18n.global.t('imageupload.crop.error.auto_crop_failed', { message: error }))
    }
  }

  // Watch for file changes
  watch(
    uppy,
    (uppyInstance) => {
      uppyInstance.on('file-added', async (file) => {
        const typedFile = file as UppyFile<Meta, Body>
        ensureOriginalStored(typedFile)
        await autoCropImage(typedFile)
        files.value = uppyInstance.getFiles()
      })
      uppyInstance.on('files-added', () => {
        files.value = uppyInstance.getFiles()
      })
      uppyInstance.on('file-removed', () => {
        files.value = uppyInstance.getFiles()
      })
      uppyInstance.on('restriction-failed', (file, error) => {
        toast.error(
          error.message ||
            i18n.global.t('imageupload.toast.file_limit_reached', { max: MAX_FILES }),
          { autoClose: 10000 },
        )
      })
    },
    { immediate: true },
  )

  // Clipboard paste handler
  async function handlePaste(event: ClipboardEvent) {
    const items = event.clipboardData?.items
    if (!items) return

    let addedCount = 0

    for (let i = 0; i < items.length; i++) {
      if (files.value.length + addedCount >= MAX_FILES) {
        toast.warning(i18n.global.t('imageupload.toast.max_images_allowed', { max: MAX_FILES }))
        break
      }

      const item = items[i]
      if (item.type.indexOf('image') !== -1) {
        const blob = item.getAsFile()
        if (blob) {
          try {
            const timestamp = Date.now()
            const extension = blob.type.split('/')[1] || 'png'
            const fileName = `pasted-image-${timestamp}.${extension}`

            uppy.value.addFile({
              name: fileName,
              type: blob.type,
              data: blob,
              source: 'clipboard',
            })

            addedCount++
          } catch (error) {
            console.error('Error adding pasted image:', error)
            toast.error(i18n.global.t('imageupload.error.paste_image_failed'), { autoClose: 10000 })
          }
        }
      }
    }

    if (addedCount > 0) {
      toast.success(i18n.global.t('imageupload.toast.added_from_clipboard', { count: addedCount }))
    }
  }

  // Setup paste listener
  onMounted(() => {
    document.addEventListener('paste', handlePaste)
  })

  onUnmounted(() => {
    document.removeEventListener('paste', handlePaste)
  })

  function getOriginalPreview(file: UppyFile<Meta, Body>): string {
    if (originalUrlMap.has(file.id)) return originalUrlMap.get(file.id)!
    const blob = file.data as Blob
    const url = URL.createObjectURL(blob)
    originalUrlMap.set(file.id, url)
    return url
  }

  function removeFile(fileId: string) {
    const url = originalUrlMap.get(fileId)
    if (url) URL.revokeObjectURL(url)
    originalUrlMap.delete(fileId)
    originalBlobMap.delete(fileId)
    uppy.value.removeFile(fileId)
  }

  function getFilePreview(file: UppyFile<Meta, Body>): string {
    return file.preview || URL.createObjectURL(file.data as Blob)
  }

  return {
    uppy,
    files,
    removeFile,
    getFilePreview,
    getOriginalPreview,
  }
}
