<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useUserStore } from '@/stores/userstore'
import { useMapStore } from '@/stores/mapstore'
import { useModal } from 'vue-final-modal'
import LoginModalView from '@/components/user/modals/LoginModalView.vue'
import { usePDServerComposable } from '@/components/map/usePDServer.js'
import { useLanguageComposable } from '@/components/map/useLanguage.js'
import { useUserRegisterComposable } from '@/components/user/useUserRegister'
import { useStringUtils } from '@/composables/useStringUtils'
import { Icon } from '@iconify/vue'

const { getFirstAndNextCapital } = useStringUtils()
const { login, logout } = useUserRegisterComposable()
const { pdServerSelect } = usePDServerComposable()
const { langSelect } = useLanguageComposable()

const userStore = useUserStore()
const mapStore = useMapStore()

const isOpened = ref(false)
function toggleSidePanel() {
  isOpened.value = !isOpened.value
}

// loggedin or not state
const hasUser = computed(() => {
  const user = userStore.user
  return user && Object.keys(user).length > 0
})

const serverName = ref('')

watch(
  () => userStore.server,
  (newServer) => {
    serverName.value = newServer?.name || ''
  },
  { immediate: true },
)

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

function doServerSelect() {
  isOpened.value = false
  pdServerSelect()
}

function doLanguageSelect() {
  isOpened.value = false
  langSelect()
}

function doLogout() {
  isOpened.value = false
  logout()
}

function doLogin() {
  isOpened.value = false
  open()
}
</script>

<template>
  <nav>
    <ul class="flex space-x-8 px-4">
      <li>
        <router-link
          :to="{ name: 'Map', params: { lang: mapStore.getLang } }"
          class="inline-block py-1 px-1 border-b-2 border-transparent font-semibold text-gray-100 hover:border-secondary-300 transition-all"
          :class="{
            'border-b-4 border-white text-white': $route.path === '/map',
          }"
        >
          Map
        </router-link>
      </li>
      <li>
        <router-link
          :to="{ name: 'Gallery', params: { lang: mapStore.getLang } }"
          class="inline-block py-1 px-1 border-b-2 border-transparent font-semibold text-gray-100 hover:border-secondary-300 transition-all"
          :class="{
            'border-b-4 border-white text-white': $route.path === '/gallery',
          }"
        >
          Gallery
        </router-link>
      </li>
    </ul>
  </nav>
  <!-- User is logged in -->
  <div
    v-if="hasUser"
    @click="toggleSidePanel"
    class="flex items-center justify-start p-1 pr-3 m-1 mt-2 mr-2 bg-primary-600 rounded-lg hover:bg-primary-700"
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
      <div v-if="!serverName" class="text-xs text-stone-300">no server selected yet</div>
      <div v-else class="text-xs text-stone-300">{{ serverName }}</div>
    </div>
    <div>
      <Icon icon="material-symbols:menu-rounded" class="size-7 ml-2" color="var(--color-white)" />
    </div>
  </div>
  <!-- User NOT logged in -->
  <div
    v-else
    class="flex items-center justify-start p-1 pr-3 m-1 bg-primary-600 rounded-lg hover:bg-primary-700"
  >
    <div
      @click="doLogin"
      class="h-9 w-9 mr-3 rounded-full bg-secondary-700 flex items-center justify-center"
    >
      <Icon icon="line-md:login" class="size-7 mr-1" color="var(--color-slate-100)" />
    </div>
    <div @click="doLogin">
      <div class="text-sm font-medium text-stone-50">Login</div>
      <div v-if="!serverName" class="text-xs text-stone-300">no server selected yet</div>
      <div v-else class="text-xs text-stone-300">{{ serverName }}</div>
    </div>
    <div @click="toggleSidePanel">
      <Icon icon="material-symbols:menu-rounded" class="size-7 ml-2" color="var(--color-white)" />
    </div>
  </div>
  <!-- SidePanel-->
  <VueSidePanel v-model="isOpened" width="300px" panel-color="var(--color-neutral-800)">
    <div class="text-white p-5 pt-25">
      <h2>configure your Pax Dei experience</h2>
      <hr class="py-2 mt-2 border-t border-t-stone-400" />

      <button
        @click="() => doServerSelect()"
        class="flex items-center text-sm font-medium text-white p-2 bg-secondary-500 hover:bg-secondary-700 focus:outline-none w-full rounded-lg mt-2"
      >
        <Icon
          icon="streamline-plump:world"
          color="var(--color-stone-200)"
          class="size-6 mr-2"
        />PaxDei Server you use
      </button>

      <button
        @click="() => doServerSelect()"
        class="flex items-center text-sm font-medium text-white p-2 bg-secondary-500 hover:bg-secondary-700 focus:outline-none w-full rounded-lg mt-5"
      >
        <Icon
          icon="solar:shield-bold-duotone"
          color="var(--color-stone-200)"
          class="size-6 mr-2"
        />your Guild
      </button>

      <button
        @click="() => doLanguageSelect()"
        class="flex items-center text-sm font-medium text-white p-2 bg-secondary-500 hover:bg-secondary-700 focus:outline-none w-full rounded-lg mt-5"
      >
        <Icon icon="mdi:language" color="var(--color-stone-200)" class="size-6 mr-2" />Your Language
      </button>

      <hr class="py-2 mt-5 border-t border-t-stone-400" />

      <button
        v-if="hasUser"
        @click="() => doLogout()"
        class="flex items-center text-sm font-medium text-white p-2 bg-secondary-800 border border-solid border-primary-500 hover:bg-secondary-900 hover:border-primary-100 focus:outline-none w-full rounded-lg mt-2"
      >
        <Icon
          icon="icon-park-outline:bye"
          color="var(--color-stone-200)"
          class="size-6 mr-2"
        />Logout
      </button>
      <button
        v-if="!hasUser"
        @click="() => doLogin()"
        class="flex items-center text-sm font-medium text-white p-2 bg-secondary-800 border border-solid border-primary-500 hover:bg-secondary-900 hover:border-primary-100 focus:outline-none w-full rounded-lg mt-2"
      >
        <Icon
          icon="icon-park-outline:bye"
          color="var(--color-stone-200)"
          class="size-6 mr-2"
        />Login
      </button>
    </div>
  </VueSidePanel>
</template>
