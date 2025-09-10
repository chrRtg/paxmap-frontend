<script setup lang="ts">
import { Icon } from '@iconify/vue'
import { VueFinalModal } from 'vue-final-modal'

const emit = defineEmits<{
  //  submit: [formData: FormData]
  'update:modelValue': [val: boolean]
  selectedserver: [val: string]
}>()

const props = defineProps<{
  serverlist: { id: string; name: string; region: string }[]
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
          <p>Please select your server</p>
        </div>
        <ul class="mt-5">
          <li v-for="server in props.serverlist" :key="server.id">
            <button
              @click="emit('selectedserver', server.id)"
              class="flex items-center text-sm font-medium text-white p-2 bg-secondary-500 hover:bg-secondary-700 focus:outline-none w-full rounded-lg mt-2"
            >
              <strong>{{ server.name }}</strong> - {{ server.region }}
            </button>
          </li>
        </ul>

        <div class="mt-7 text-slate-700 text-xs">
          Your server matters — select it to unlock player made locations.
        </div>
      </div>
    </div>
  </VueFinalModal>
</template>
