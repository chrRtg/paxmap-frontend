import { ref, onMounted, onUnmounted } from 'vue'
import { toast } from 'vue3-toastify'
import {
  determineAspectRatio,
  cropImage,
  createObjectURL,
  type AspectRatio,
} from '@/composables/useImageCrop'

export interface ProcessedFile {
  file: File
  dimensions: { width: number; height: number }
  croppedBlob: Blob
  aspectRatio: AspectRatio
  cropPosition: { x: number; y: number }
}

export function useImageUpload(maxFiles: number, onFilesChange: (files: ProcessedFile[]) => void) {
  const fileInput = ref<HTMLInputElement>()
  const processedFiles = ref<ProcessedFile[]>([])

  async function processFile(file: File, isFromClipboard = false) {
    if (processedFiles.value.length >= maxFiles) {
      toast.error(`Maximum ${maxFiles} images allowed`)
      return
    }

    const img = new Image()
    img.onload = async () => {
      const aspectRatio = determineAspectRatio(img.width, img.height)
      const croppedBlob = await cropImage(file, aspectRatio, { x: 0.5, y: 0.5 })

      processedFiles.value.push({
        file,
        dimensions: { width: img.width, height: img.height },
        croppedBlob,
        aspectRatio,
        cropPosition: { x: 0.5, y: 0.5 },
      })

      onFilesChange([...processedFiles.value])
      if (isFromClipboard) toast.success('Image added from clipboard!')
    }
    img.src = createObjectURL(file)
  }

  async function handleFileChange(event: Event) {
    const input = event.target as HTMLInputElement
    const files = input.files
    if (!files) return
    const filesToProcess = Array.from(files).slice(0, maxFiles)
    for (const file of filesToProcess) await processFile(file, false)
    input.value = ''
  }

  async function handlePaste(event: ClipboardEvent) {
    const items = event.clipboardData?.items
    if (!items) return
    for (let i = 0; i < items.length; i++) {
      const item = items[i]
      if (item.type.indexOf('image') === 0) {
        event.preventDefault()
        const blob = item.getAsFile()
        if (blob) {
          const file = new File([blob], `pasted-image-${Date.now()}.png`, { type: blob.type })
          await processFile(file, true)
        }
      }
    }
  }

  function removeFile(index: number) {
    processedFiles.value.splice(index, 1)
    onFilesChange([...processedFiles.value])
  }

  function updateFile(index: number, updates: Partial<ProcessedFile>) {
    Object.assign(processedFiles.value[index], updates)
    onFilesChange([...processedFiles.value])
  }

  function reorderFiles(fromIndex: number, toIndex: number) {
    const file = processedFiles.value[fromIndex]
    processedFiles.value.splice(fromIndex, 1)
    processedFiles.value.splice(toIndex, 0, file)
    onFilesChange([...processedFiles.value])
  }

  onMounted(() => window.addEventListener('paste', handlePaste))
  onUnmounted(() => window.removeEventListener('paste', handlePaste))

  return {
    fileInput,
    processedFiles,
    handleFileChange,
    removeFile,
    updateFile,
    reorderFiles,
  }
}
