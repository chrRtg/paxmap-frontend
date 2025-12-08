<script setup lang="ts">
import { computed, ref } from 'vue'
import { VueFinalModal } from 'vue-final-modal'
import { Icon } from '@iconify/vue'
import Uppy from '@uppy/core'
import Tus from '@uppy/tus'
import { Dropzone, FilesGrid, UploadButton, UppyContextProvider } from '@uppy/vue'

const emit = defineEmits<{
  //  submit: [formData: FormData]
  'update:modelValue': [val: boolean]
}>()

const uppy = computed(() =>
  new Uppy().use(Tus, {
    endpoint: 'https://tusd.tusdemo.net/files/',
  }),
)
</script>

<template>
  <VueFinalModal
    class="flex justify-center items-center"
    @update:model-value="(val) => emit('update:modelValue', val)"
  >
    <div class="relative text-white bg-neutral-800 rounded-lg w-[90vh] shadow">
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

        <UppyContextProvider :uppy="uppy">
          <main class="p-5">
            <article class="overflow-y-auto max-h-[70vh] pr-2 mb-5">
              <Dropzone />
              <FilesGrid :columns="4" />
            </article>

            <UploadButton />
          </main>
        </UppyContextProvider>
      </div>
    </div>
  </VueFinalModal>
</template>

<style src="@uppy/vue/css/style.css"></style>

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
