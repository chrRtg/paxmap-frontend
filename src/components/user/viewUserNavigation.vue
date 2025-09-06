<script setup lang="ts">
import { ref, computed } from 'vue'
import { useUserStore } from '@/stores/userstore'
import { useModal } from 'vue-final-modal'
import LoginModalView from '@/components/user/modals/LoginModalView.vue'
import { useUserRegisterComposable } from '@/components/user/useUserRegister'
import { useStringUtils } from '@/composables/useStringUtils'
import { Icon } from '@iconify/vue'

const { getFirstAndNextCapital } = useStringUtils()
const { login, logout } = useUserRegisterComposable()

const userStore = useUserStore()

const isOpened = ref(false)
function toggleSidePanel() {
  isOpened.value = !isOpened.value
}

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
  component: LoginModalView,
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

function doLogout() {
  isOpened.value = false
  logout()
}
</script>

<template>
  <div
    v-if="hasUser"
    @click="toggleSidePanel"
    class="flex items-center justify-start p-1 pr-3 m-1 bg-primary-600 rounded-lg hover:bg-primary-700"
  >
    <div class="h-9 w-9 mr-3">
      <img
        v-if="userStore.getAvatar"
        class="h-full w-full rounded-full object-cover object-center ring ring-stone-400"
        :src="userStore.getAvatar"
        alt=""
      />
      <div
        v-else
        class="inline-flex items-center justify-center w-9 h-9 text-xl text-white bg-secondary-700 rounded-full"
      >
        {{ getFirstAndNextCapital(userStore.getUserName) }}
      </div>
    </div>
    <div>
      <div class="text-sm font-medium text-stone-50">{{ userStore.getUserName }}</div>
      <div class="text-xs text-stone-300">no server selected yet</div>
    </div>
    <div>
      <Icon icon="material-symbols:menu-rounded" class="size-7 ml-2" color="var(--color-white)" />
    </div>
  </div>
  <div v-else class="flex items-center justify-start pr-3">
    <button
      @click="() => open()"
      class="flex items-center rounded-lg px-4 py-2 text-sm font-medium text-white bg-secondary-600 hover:bg-secondary-700 focus:outline-none"
    >
      <Icon icon="line-md:login" class="size-6 mr-2" />Login
    </button>
  </div>
  <VueSidePanel v-model="isOpened" width="300px" panel-color="var(--color-neutral-800)">
    <div class="text-white p-5 pt-20">
      <h2>lot of functionality</h2>
      <hr class="py-2 mt-2 border-t border-t-stone-400" />
      <button
        @click="() => doLogout()"
        class="flex items-center text-sm font-medium text-white p-2 bg-secondary-800 hover:bg-secondary-900 focus:outline-none w-full rounded-lg mt-5"
      >
        <Icon
          icon="icon-park-outline:bye"
          color="var(--color-stone-200)"
          class="size-6 mr-2"
        />Logout
      </button>
    </div>
  </VueSidePanel>
</template>
