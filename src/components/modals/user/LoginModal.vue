<script setup lang="ts">
import { useModal } from 'vue-final-modal'
import LoginModal from '@/components/modals/user/LoginModalView.vue'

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
        window.location.href = import.meta.env.VITE_API_URL + 'auth/discord'
      }
      close()
    },
  },
})

async function login(formData: FormData) {
  try {
    const response = await fetch(import.meta.env.VITE_API_URL + 'login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: formData.username,
        password: formData.password,
      }),
      // credentials: 'include', // include if using cookie/session auth
    })
    if (!response.ok) {
      const errData = await response.json()
      // tbd TOAST
      console.error('Login failed:', errData)
      // errorMessage.value = errData.message || 'Login failed.'
      return
    }
    const data = await response.json()
    // handle success (store token, redirect, etc.)
    console.log('Login success:', data)
  } catch (err) {
    // tbd TOAST
    //errorMessage.value = 'Server error.'
    console.error(err)
  }
}
</script>

<template>
  <button @click="() => open()">Open LoginModal2</button>
</template>
