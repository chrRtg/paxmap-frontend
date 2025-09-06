<script setup lang="ts">
import { computed } from 'vue'
import { useUserStore } from '@/stores/userstore'
import { useModal } from 'vue-final-modal'
import LoginModal from '@/components/user/modals/LoginModalView.vue'
import { useUserRegisterComposable } from '@/components/user/useUserRegister'
import { useStringUtils } from '@/composables/useStringUtils'
import { Icon } from '@iconify/vue'

const { getFirstAndNextCapital } = useStringUtils()
const { login, logout } = useUserRegisterComposable()

const userStore = useUserStore()

// loggedin or not state
const hasUser = computed(() => {
  const user = userStore.user
  return user && Object.keys(user).length > 0
})

// ### Login Modal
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
  <div v-if="hasUser" class="flex items-center justify-start pr-3">
    <div @click="() => logout()" class="h-10 w-10 mr-3">
      <img
        v-if="userStore.getAvatar"
        class="h-full w-full rounded-full object-cover object-center ring ring-stone-400"
        :src="userStore.getAvatar"
        alt=""
      />
      <div
        v-else
        class="inline-flex items-center justify-center w-10 h-10 text-xl text-white bg-secondary-700 rounded-full"
      >
        {{ getFirstAndNextCapital(userStore.getUserName) }}
      </div>
    </div>
    <div>
      <div class="text-sm font-medium text-stone-50">{{ userStore.getUserName }}</div>
      <div class="text-xs text-stone-200">no server selected yet</div>
    </div>
    <div>
      <Icon icon="tabler:caret-down-filled" width="20" height="20" style="color: #ce2929" />
    </div>
  </div>
  <div v-else class="flex items-center justify-start pr-3">
    <button @click="() => open()">Login</button>
  </div>
</template>
