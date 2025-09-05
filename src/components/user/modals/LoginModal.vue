<script setup lang="ts">
import { useModal } from 'vue-final-modal'
import LoginModal from '@/components/user/modals/LoginModalView.vue'
import { useUserRegisterComposable } from '@/components/user/useUserRegister'

const { login, logout } = useUserRegisterComposable()

export type FormData = {
  username: string
  password: string
}

const { open, close } = useModal({
  component: LoginModal,
  attrs: {
    onSubmit(formData) {
      login(formData)
      close()
    },
    onDclogin(val) {
      if (val) {
        // logut curren user first
        logout()
        window.location.href = import.meta.env.VITE_API_URL + 'auth/discord'
      }
      close()
    },
  },
})
</script>

<template>
  <button @click="() => open()">Open LoginModal2</button>
</template>
