<script setup lang="ts">
import { ref } from 'vue'
import { Icon } from '@iconify/vue'
import { VueFinalModal } from 'vue-final-modal'

const emit = defineEmits<{
  //  submit: [formData: FormData]
  'update:modelValue': [val: boolean]
}>()
</script>

<template>
  <VueFinalModal
    class="flex justify-center items-center"
    @update:model-value="(val) => emit('update:modelValue', val)"
  >
    <div class="relative bg-white rounded-lg w-[350px] shadow">
      <button
        type="button"
        class="absolute top-0 right-0 text-gray-400 bg-transparent hover:bg-gray-200 hover:text-gray-900 rounded-lg text-sm p-1.5 ml-auto inline-flex items-center popup-close"
        @click="emit('update:modelValue', false)"
      >
        <Icon icon="material-symbols:close" width="24" height="24" />
        <span class="sr-only">Close popup</span>
      </button>

      <div class="p-5">
        <div class="">
          <p class="mb-3 text-2xl font-semibold leading-5 text-slate-900">your Pax Dei Server</p>
        </div>

        <div class="mt-7 flex flex-col gap-2">CONTENT</div>
      </div>
    </div>
  </VueFinalModal>
</template>
