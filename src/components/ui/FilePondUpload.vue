<script setup lang="ts">
import { ref, reactive, computed } from 'vue'

interface Props {
  maxFiles?: number
}

interface ProcessedFile {
  file: File
  dimensions: { width: number; height: number }
  croppedBlob: Blob
  aspectRatio: '4:3' | '3:4' | '1:1'
  cropPosition: { x: number; y: number }
}

const props = withDefaults(defineProps<Props>(), {
  maxFiles: 5,
})

const emit = defineEmits<{
  filesSelected: [files: ProcessedFile[]]
}>()

const fileInput = ref<HTMLInputElement>()
const processedFiles = reactive<ProcessedFile[]>([])
const draggedIndex = ref<number | null>(null)
const dragOverIndex = ref<number | null>(null)

// Crop editor state
const editingIndex = ref<number | null>(null)
const editingRatio = ref<'4:3' | '3:4' | '1:1'>('4:3')
const cropOffset = ref({ x: 0, y: 0 })
const isDraggingCrop = ref(false)
const dragStartPos = ref({ x: 0, y: 0 })
const previewImage = ref<string>('')

// Make URL available in template
const createObjectURL = (blob: Blob | File) => URL.createObjectURL(blob)

/**
 * Determine aspect ratio based on image dimensions
 */
const determineAspectRatio = (width: number, height: number): '4:3' | '3:4' | '1:1' => {
  const ratio = width / height

  if (
    Math.abs(ratio - 1.333) < Math.abs(ratio - 0.75) &&
    Math.abs(ratio - 1.333) < Math.abs(ratio - 1)
  ) {
    return '4:3'
  } else if (
    Math.abs(ratio - 0.75) < Math.abs(ratio - 1.333) &&
    Math.abs(ratio - 0.75) < Math.abs(ratio - 1)
  ) {
    return '3:4'
  } else {
    return '1:1'
  }
}

/**
 * Crop image to specified aspect ratio with custom position
 */
const cropImage = async (
  file: File,
  aspectRatio: '4:3' | '3:4' | '1:1',
  cropPos: { x: number; y: number } = { x: 0, y: 0 },
): Promise<Blob> => {
  return new Promise((resolve) => {
    const reader = new FileReader()
    reader.onload = (e) => {
      const img = new Image()
      img.onload = () => {
        const canvas = document.createElement('canvas')
        const ctx = canvas.getContext('2d')!
        const { width, height } = img

        let targetWidth = width
        let targetHeight = height
        let startX = 0
        let startY = 0

        const ratios: { [key: string]: number } = {
          '4:3': 4 / 3,
          '3:4': 3 / 4,
          '1:1': 1,
        }

        const targetRatio = ratios[aspectRatio]
        const currentRatio = width / height

        if (currentRatio > targetRatio) {
          targetWidth = Math.round(height * targetRatio)
          const maxOffset = width - targetWidth
          startX = Math.round(maxOffset * cropPos.x)
        } else {
          targetHeight = Math.round(width / targetRatio)
          const maxOffset = height - targetHeight
          startY = Math.round(maxOffset * cropPos.y)
        }

        canvas.width = targetWidth
        canvas.height = targetHeight
        ctx.drawImage(
          img,
          startX,
          startY,
          targetWidth,
          targetHeight,
          0,
          0,
          targetWidth,
          targetHeight,
        )

        canvas.toBlob(resolve, 'image/jpeg', 0.9)
      }
      img.src = e.target?.result as string
    }
    reader.readAsDataURL(file)
  })
}

/**
 * Handle file selection
 */
const handleFileChange = async (event: Event) => {
  const input = event.target as HTMLInputElement
  const files = input.files

  if (!files) return

  const filesToProcess = Array.from(files).slice(0, props.maxFiles)

  for (const file of filesToProcess) {
    const img = new Image()

    img.onload = async () => {
      const aspectRatio = determineAspectRatio(img.width, img.height)
      const croppedBlob = await cropImage(file, aspectRatio, { x: 0.5, y: 0.5 })

      const processedFile: ProcessedFile = {
        file,
        dimensions: { width: img.width, height: img.height },
        croppedBlob,
        aspectRatio,
        cropPosition: { x: 0.5, y: 0.5 },
      }

      processedFiles.push(processedFile)
      emit('filesSelected', [...processedFiles])
    }

    img.src = createObjectURL(file)
  }

  input.value = ''
}

const triggerFileInput = () => {
  fileInput.value?.click()
}

const removeFile = (index: number) => {
  processedFiles.splice(index, 1)
  emit('filesSelected', [...processedFiles])
}

/**
 * Drag and drop reordering
 */
const handleDragStart = (index: number) => {
  draggedIndex.value = index
}

const handleDragOver = (index: number, event: DragEvent) => {
  event.preventDefault()
  dragOverIndex.value = index
}

const handleDragLeave = () => {
  dragOverIndex.value = null
}

const handleDrop = (dropIndex: number) => {
  if (draggedIndex.value === null || draggedIndex.value === dropIndex) {
    draggedIndex.value = null
    dragOverIndex.value = null
    return
  }

  const draggedFile = processedFiles[draggedIndex.value]
  processedFiles.splice(draggedIndex.value, 1)
  processedFiles.splice(dropIndex, 0, draggedFile)

  draggedIndex.value = null
  dragOverIndex.value = null
  emit('filesSelected', [...processedFiles])
}

const handleDragEnd = () => {
  draggedIndex.value = null
  dragOverIndex.value = null
}

/**
 * Crop editor functions
 */
const openCropEditor = (index: number) => {
  editingIndex.value = index
  const file = processedFiles[index]
  editingRatio.value = file.aspectRatio
  cropOffset.value = { ...file.cropPosition }
  previewImage.value = createObjectURL(file.file)
}

const closeCropEditor = () => {
  editingIndex.value = null
  previewImage.value = ''
}

const changeAspectRatio = (ratio: '4:3' | '3:4' | '1:1') => {
  editingRatio.value = ratio
  cropOffset.value = { x: 0.5, y: 0.5 }
}

const startCropDrag = (event: MouseEvent) => {
  isDraggingCrop.value = true
  dragStartPos.value = { x: event.clientX, y: event.clientY }
}

const handleCropDrag = (event: MouseEvent) => {
  if (!isDraggingCrop.value) return

  const deltaX = (event.clientX - dragStartPos.value.x) / 300
  const deltaY = (event.clientY - dragStartPos.value.y) / 300

  cropOffset.value.x = Math.max(0, Math.min(1, cropOffset.value.x + deltaX))
  cropOffset.value.y = Math.max(0, Math.min(1, cropOffset.value.y + deltaY))

  dragStartPos.value = { x: event.clientX, y: event.clientY }
}

const stopCropDrag = () => {
  isDraggingCrop.value = false
}

const applyCropChanges = async () => {
  if (editingIndex.value === null) return

  const file = processedFiles[editingIndex.value]
  const newCroppedBlob = await cropImage(file.file, editingRatio.value, cropOffset.value)

  file.aspectRatio = editingRatio.value
  file.croppedBlob = newCroppedBlob
  file.cropPosition = { ...cropOffset.value }

  emit('filesSelected', [...processedFiles])
  closeCropEditor()
}

const cropPreviewStyle = computed(() => {
  if (editingIndex.value === null) return {}

  const file = processedFiles[editingIndex.value]
  const { width, height } = file.dimensions

  const ratios: { [key: string]: number } = {
    '4:3': 4 / 3,
    '3:4': 3 / 4,
    '1:1': 1,
  }

  const targetRatio = ratios[editingRatio.value]
  const currentRatio = width / height

  let cropWidth = 100
  let cropHeight = 100
  let left = 0
  let top = 0

  if (currentRatio > targetRatio) {
    // Image is wider
    cropWidth = (targetRatio / currentRatio) * 100
    left = (100 - cropWidth) * cropOffset.value.x
  } else {
    // Image is taller
    cropHeight = (currentRatio / targetRatio) * 100
    top = (100 - cropHeight) * cropOffset.value.y
  }

  return {
    width: `${cropWidth}%`,
    height: `${cropHeight}%`,
    left: `${left}%`,
    top: `${top}%`,
  }
})
</script>

<template>
  <div class="filepond-wrapper space-y-6">
    <!-- File Input -->
    <input
      ref="fileInput"
      type="file"
      multiple
      accept="image/jpeg,image/png,image/webp"
      @change="handleFileChange"
      class="hidden"
    />

    <!-- Upload Area -->
    <div
      @click="triggerFileInput"
      @dragover.prevent="$event.dataTransfer.dropEffect = 'copy'"
      @drop.prevent="
        (e) => {
          fileInput.files = e.dataTransfer.files
          handleFileChange({ target: fileInput })
        }
      "
      class="border-2 border-dashed border-slate-500 rounded-lg p-8 text-center cursor-pointer hover:border-slate-400 transition-colors"
    >
      <div class="text-4xl mb-2">📁</div>
      <p class="text-white font-semibold">Drag & drop your images or click here</p>
      <p class="text-sm text-gray-400 mt-2">
        Max {{ maxFiles }} images, 5MB each (JPEG, PNG, WebP)
      </p>
    </div>

    <!-- Image Preview with Aspect Ratio Info -->
    <div v-if="processedFiles.length > 0">
      <p class="text-sm text-gray-400 mb-4">Drag images to reorder them</p>
      <div class="grid grid-cols-2 md:grid-cols-3 gap-4">
        <div
          v-for="(processedFile, index) in processedFiles"
          :key="`${processedFile.file.name}-${index}`"
          draggable="true"
          @dragstart="handleDragStart(index)"
          @dragover="handleDragOver(index, $event)"
          @dragleave="handleDragLeave"
          @drop="handleDrop(index)"
          @dragend="handleDragEnd"
          :class="[
            'relative group cursor-move transition-all',
            draggedIndex === index && 'opacity-50 scale-95',
            dragOverIndex === index &&
              draggedIndex !== index &&
              'ring-2 ring-primary-500 scale-105',
          ]"
        >
          <img
            :src="createObjectURL(processedFile.croppedBlob)"
            :alt="processedFile.file.name"
            class="w-full h-48 rounded-lg border-2 border-slate-500 object-cover"
          />
          <div
            class="absolute bottom-0 left-0 right-0 bg-black/70 rounded-b-lg p-2 text-xs text-white"
          >
            <p class="font-semibold">#{{ index + 1 }}</p>
            <p>{{ processedFile.aspectRatio }}</p>
            <p>{{ processedFile.dimensions.width }}×{{ processedFile.dimensions.height }}</p>
          </div>

          <!-- Drag Handle Icon -->
          <div
            class="absolute top-2 left-2 bg-black/70 rounded-full w-8 h-8 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity text-white"
          >
            ⋮⋮
          </div>

          <!-- Edit Crop Button -->
          <button
            type="button"
            @click.stop="openCropEditor(index)"
            class="absolute top-12 left-2 bg-blue-600 hover:bg-blue-700 rounded-full w-8 h-8 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity text-white font-bold"
            title="Edit crop"
          >
            ✂
          </button>

          <!-- Remove Button -->
          <button
            type="button"
            @click.stop="removeFile(index)"
            class="absolute top-2 right-2 bg-red-600 hover:bg-red-700 rounded-full w-8 h-8 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity text-white font-bold"
          >
            ✕
          </button>
        </div>
      </div>
    </div>

    <!-- Crop Editor Modal -->
    <div
      v-if="editingIndex !== null"
      class="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4"
      @click.self="closeCropEditor"
    >
      <div class="bg-slate-800 rounded-lg p-6 max-w-3xl w-full space-y-6">
        <!-- Header -->
        <div class="flex justify-between items-center">
          <h3 class="text-2xl font-bold text-white">Adjust Crop</h3>
          <button
            @click="closeCropEditor"
            class="text-gray-400 hover:text-white text-2xl leading-none"
          >
            ×
          </button>
        </div>

        <!-- Aspect Ratio Selector -->
        <div class="space-y-2">
          <label class="text-sm text-gray-400">Aspect Ratio:</label>
          <div class="flex gap-2">
            <button
              v-for="ratio in ['4:3', '3:4', '1:1']"
              :key="ratio"
              @click="changeAspectRatio(ratio as '4:3' | '3:4' | '1:1')"
              :class="[
                'px-4 py-2 rounded-lg font-semibold transition-colors',
                editingRatio === ratio
                  ? 'bg-primary-500 text-white'
                  : 'bg-slate-700 text-gray-300 hover:bg-slate-600',
              ]"
            >
              {{ ratio }}
            </button>
          </div>
        </div>

        <!-- Crop Preview -->
        <div class="space-y-2">
          <label class="text-sm text-gray-400">
            Drag the image to adjust position (the highlighted area will be kept):
          </label>
          <div
            class="relative w-full h-96 bg-slate-900 rounded-lg overflow-hidden cursor-move"
            @mousedown="startCropDrag"
            @mousemove="handleCropDrag"
            @mouseup="stopCropDrag"
            @mouseleave="stopCropDrag"
          >
            <img
              :src="previewImage"
              alt="Preview"
              class="absolute w-full h-full object-contain"
              draggable="false"
            />
            <!-- Crop overlay -->
            <div class="absolute inset-0 pointer-events-none">
              <div class="absolute border-4 border-primary-500 shadow-lg" :style="cropPreviewStyle">
                <div class="absolute inset-0 bg-primary-500/10"></div>
              </div>
            </div>
            <!-- Dimmed areas outside crop -->
            <div class="absolute inset-0 bg-black/50 pointer-events-none"></div>
            <div
              class="absolute bg-transparent pointer-events-none"
              :style="cropPreviewStyle"
            ></div>
          </div>
        </div>

        <!-- Actions -->
        <div class="flex gap-4 justify-end">
          <button
            @click="closeCropEditor"
            class="px-6 py-2 rounded-lg border border-gray-500 hover:bg-slate-700 text-white transition-colors"
          >
            Cancel
          </button>
          <button
            @click="applyCropChanges"
            class="px-6 py-2 rounded-lg bg-primary-500 hover:bg-primary-600 text-white font-semibold transition-colors"
          >
            Apply Crop
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.filepond-wrapper {
  font-family: inherit;
}
</style>
