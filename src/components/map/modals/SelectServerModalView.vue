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
  serverreq: boolean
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
        <span class="sr-only">{{ $t('message.close_modal') }}</span>
      </button>

      <div class="p-5">
        <div class="">
          <p class="mb-3 text-2xl font-semibold leading-5 text-slate-300">
            {{ props.serverreq ? $t('server.title_req') : $t('server.title') }}
          </p>
          <p>{{ props.serverreq ? $t('server.select_server_req') : $t('server.select_server') }}</p>
        </div>
        <ul class="mt-5">
          <li v-for="server in props.serverlist" :key="server.id">
            <button
              @click="emit('selectedserver', server.id)"
              class="flex items-center text-sm font-medium text-white p-2 bg-secondary-700 hover:bg-secondary-800 focus:outline-none w-full rounded-lg mt-2"
            >
              <strong>{{ server.name }}</strong> - {{ server.region }}
            </button>
          </li>
        </ul>

        <div class="text-xs text-neutral-300 mt-4 p-1 px-2 bg-neutral-700">
          {{ $t('server.why_footer') }}
        </div>
      </div>
    </div>
  </VueFinalModal>
</template>
