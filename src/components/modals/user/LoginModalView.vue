<script setup lang="ts">
import { ref } from 'vue'
import { Icon } from '@iconify/vue'
import { VueFinalModal } from 'vue-final-modal'

export type FormData = {
  username: string
  password: string
}

const loginusername = ref('')
const loginpassword = ref('')

const emit = defineEmits<{
  submit: [formData: FormData]
  dclogin: [val: boolean]
  'update:modelValue': [val: boolean]
}>()

function login() {
  const values = {
    username: loginusername.value,
    password: loginpassword.value,
  }
  emit('submit', values)
}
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
          <p class="mb-3 text-2xl font-semibold leading-5 text-slate-900">PaxMap Login</p>
        </div>

        <div class="mt-7 flex flex-col gap-2">
          <button
            @click="emit('dclogin', true)"
            class="flex items-center border border-gray-300 rounded-lg shadow-md px-6 py-2 text-sm font-medium text-white bg-[rgb(114,137,218)] hover:bg-[rgb(102,123,196)] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500"
          >
            <Icon icon="fa-brands:discord" width="24" height="24" class="mr-4" />Continue with
            Discord
          </button>
        </div>

        <div class="flex w-full items-center gap-2 py-6 text-sm text-slate-600">
          <div class="h-px w-full bg-slate-200"></div>
          OR
          <div class="h-px w-full bg-slate-200"></div>
        </div>

        <form class="w-full" @submit.prevent="login">
          <label for="loginusername" class="sr-only">User Name</label>
          <input
            v-model="loginusername"
            name="loginusername"
            type="text"
            autocomplete="username"
            required=""
            class="block w-full rounded-lg border border-gray-300 px-3 py-2 shadow-sm outline-none placeholder:text-gray-400 focus:ring-2 focus:ring-black focus:ring-offset-1"
            placeholder="Username"
            value=""
          />
          <label for="loginpassword" class="sr-only">Password</label>
          <input
            v-model="loginpassword"
            name="loginpassword"
            type="password"
            autocomplete="current-password"
            required=""
            class="mt-2 block w-full rounded-lg border border-gray-300 px-3 py-2 shadow-sm outline-none placeholder:text-gray-400 focus:ring-2 focus:ring-black focus:ring-offset-1"
            placeholder="Password"
            value=""
          />

          <button
            type="submit"
            class="inline-flex w-full items-center justify-center rounded-lg bg-primary-500 hover:bg-primary-600 p-2 py-3 mt-6 text-sm font-medium text-white outline-none focus:ring-2 focus:ring-black focus:ring-offset-1 disabled:bg-gray-400"
          >
            Login with Username and Password
          </button>
        </form>
      </div>
    </div>
  </VueFinalModal>
</template>
