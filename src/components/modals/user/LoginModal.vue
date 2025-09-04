<script setup lang="ts">
import { useModal } from 'vue-final-modal'
import { useUserStore } from '@/stores/userstore'
import LoginModal from '@/components/modals/user/LoginModalView.vue'
import { IconCalendarUser } from '@tabler/icons-vue'

const userStore = useUserStore()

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
      clearUser()
      // errorMessage.value = errData.message || 'Login failed.'
      return
    }
    const loginData = await response.json()
    // handle success (store token, redirect, etc.)
    //console.log('Login success:', data)
    handleSuccesfulLogin(loginData)
    fetchUserProfile()
  } catch (err) {
    // tbd TOAST
    //errorMessage.value = 'Server error.'
    console.error(err)
    clearUser()
  }
}

function handleSuccesfulLogin(loginData) {
  userStore.setAtok(loginData.data.token)
  userStore.setUserName(loginData.data.name)
}

function clearUser() {
  userStore.setAtok('')
  userStore.setUserName('')
  userStore.setAvatar('')
}

async function fetchUserProfile() {
  try {
    const response = await fetch(import.meta.env.VITE_API_URL + 'profile', {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        Authorization: 'Bearer ' + userStore.getAtok,
      },
    })
    if (!response.ok) {
      const errData = await response.json()
      // tbd TOAST
      console.error('Fetch Profile failed:', errData)
      clearUser()
      // errorMessage.value = errData.message || 'Login failed.'
      return
    }
    const profileResponse = await response.json()
    // handle success (store token, redirect, etc.)
    console.log('profileResponse success:', profileResponse)
    //handleSuccesfulLogin(loginData)
  } catch (err) {
    // tbd TOAST
    //errorMessage.value = 'Server error.'
    console.error(err)
    clearUser()
  }
}
</script>

<template>
  <button @click="() => open()">Open LoginModal2</button>
</template>
