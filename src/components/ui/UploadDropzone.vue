<script setup lang="ts">
interface Props {
  maxFiles: number
}
defineProps<Props>()

const emit = defineEmits<{
  click: []
  filesDropped: [files: FileList]
}>()

const handleDrop = (event: DragEvent) => {
  const files = event.dataTransfer?.files
  if (files) emit('filesDropped', files)
}
</script>

<template>
  <div
    @click="emit('click')"
    @dragover.prevent="$event.dataTransfer!.dropEffect = 'copy'"
    @drop.prevent="handleDrop"
    class="border-2 border-dashed border-slate-500 rounded-lg p-8 text-center cursor-pointer hover:border-slate-400 transition-colors"
  >
    <div class="text-4xl mb-2">📁</div>
    <p class="text-white font-semibold">Drag & drop your images or click here</p>
    <p class="text-sm text-gray-400 mt-2">Max {{ maxFiles }} images, 5MB each (JPEG, PNG, WebP)</p>
    <p class="text-xs text-gray-500 mt-3 flex items-center justify-center gap-2">
      <span class="inline-block px-2 py-1 bg-slate-700 rounded text-gray-300 font-mono text-xs"
        >Ctrl+V</span
      >
      to paste from clipboard
    </p>
  </div>
</template>
