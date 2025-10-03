<script setup lang="ts">
import { Icon } from '@iconify/vue'
import { VueFinalModal } from 'vue-final-modal'

const emit = defineEmits<{
  'update:modelValue': [val: boolean]
  selectedlanguage: [val: string]
}>()

const props = defineProps<{
  languagelist: { id: string; name: string; flag: string }[]
}>()
</script>

<template>
  <VueFinalModal
    class="flex justify-center items-center"
    @update:model-value="(val) => emit('update:modelValue', val)"
  >
    <div class="relative text-white bg-neutral-800 rounded-lg w-[350px] shadow">
      <button
        type="button"
        class="absolute top-0 right-0 text-gray-400 bg-neutral-600 hover:bg-neutral-700 hover:text-white rounded-lg text-sm p-1.5 ml-auto inline-flex items-center popup-close"
        @click="emit('update:modelValue', false)"
      >
        <Icon icon="material-symbols:close" width="24" height="24" />
        <span class="sr-only">Close popup</span>
      </button>

      <div class="p-5">
        <div class="">
          <p class="mb-3 text-2xl font-semibold leading-5 text-slate-300">your Pax Dei Server</p>
          <p>Please select your Language</p>
        </div>
        <ul class="mt-5">
          <li v-for="language in props.languagelist" :key="language.id">
            <button
              @click="emit('selectedlanguage', language.id)"
              class="flex items-center text-sm font-medium text-white p-2 bg-secondary-500 hover:bg-secondary-800 focus:outline-none w-full rounded-lg mt-2"
            >
              <iconify-icon
                :icon="`flagpack:${language.flag}`"
                width="20"
                height="20"
                class="mr-2"
              />
              <strong>{{ language.name }}</strong>
            </button>
          </li>
        </ul>

        <div class="text-xs text-neutral-300 mt-4 p-1 px-2 bg-neutral-700">
          Your server matters — select it to unlock player made locations.
        </div>
      </div>
    </div>
  </VueFinalModal>
</template>
