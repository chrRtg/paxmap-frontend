<script setup lang="ts">
import { VueFinalModal } from 'vue-final-modal'
import { Icon } from '@iconify/vue'
import GalleryImageUpload from '@/components/ui/GalleryImagesUpload.vue'
import type { ProcessedFile } from '@/composables/useImageUpload'

const emit = defineEmits<{
  //  submit: [formData: FormData]
  'update:modelValue': [val: boolean]
  selectedguild: [val: string]
}>()

const props = defineProps<{
  onDone?: (files: ProcessedFile[], description: string) => void
  onCancel?: () => void
}>()

function handleUpload(files: ProcessedFile[], description: string) {
  console.log('Upload triggered with files:', files, 'and description:', description)
  if (props.onDone) {
    props.onDone(files, description)
  }
}
</script>

<template>
  <VueFinalModal
    class="flex justify-center items-center"
    @update:model-value="(val) => emit('update:modelValue', val)"
  >
    <div class="relative text-white bg-neutral-800 rounded-lg w-[800px] shadow">
      <button
        type="button"
        class="absolute top-0 right-0 text-gray-400 bg-neutral-600 hover:bg-neutral-700 hover:text-white rounded-lg text-sm p-1.5 ml-auto inline-flex items-center popup-close"
        @click="emit('update:modelValue', false)"
      >
        <Icon icon="material-symbols:close" width="24" height="24" />
        <span class="sr-only">{{ $t('message.close_modal') }}</span>
      </button>

      <div class="p-5">
        <div class="pb-5">
          <p class="mb-3 text-2xl font-semibold leading-5 text-slate-300">Add Images</p>
          <p>Category - Locationtype on Map (at server)</p>
        </div>
        <GalleryImageUpload :max-files="3" @upload="handleUpload" />
      </div>
    </div>
  </VueFinalModal>
</template>

<style scoped>
::-webkit-scrollbar {
  width: 3px;
}

::-webkit-scrollbar-track {
  background: transparent;
}

::-webkit-scrollbar-thumb {
  background-color: var(--color-primary-500);
  border-radius: 20px;
  border: transparent;
}
</style>
