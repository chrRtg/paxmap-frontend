<script setup lang="ts">
import { Icon } from '@iconify/vue'
import { VueFinalModal } from 'vue-final-modal'

const emit = defineEmits<{
  dclogin: [val: boolean]
  'update:modelValue': [val: boolean]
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
            {{ $t('login.reqtitle') }}
          </p>
          <p class="text-sm text-gray-400 mb-4">
            {{ $t('login.reqdesc') }}
          </p>
        </div>

        <div class="mt-7 flex flex-col gap-2">
          <button
            @click="emit('dclogin', true)"
            class="flex items-center border border-gray-300 rounded-lg shadow-md px-6 py-2 text-sm font-medium text-white bg-[rgb(114,137,218)] hover:bg-[rgb(102,123,196)] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500"
          >
            <Icon icon="fa-brands:discord" width="24" height="24" class="mr-4" />{{
              $t('login.login_with_discord')
            }}
          </button>
          <p class="text-xs text-gray-400 mt-2">
            {{ $t('login.reqhint') }}
          </p>
        </div>
      </div>
    </div>
  </VueFinalModal>
</template>
