<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useUserStore } from '@/stores/userstore'
import { useModal } from 'vue-final-modal'
import LoginModalView from '@/components/user/modals/LoginModalView.vue'
import { usePDServerComposable } from '@/components/map/usePDServer.ts'
import { useLanguageComposable } from '@/components/map/useLanguage.js'
import { useUserRegisterComposable } from '@/components/user/useUserRegister'
import { useGuildComposable } from '@/components/map/useGuild'
import { useStringUtils } from '@/composables/useStringUtils'
import { Icon } from '@iconify/vue'

const { getFirstAndNextCapital } = useStringUtils()
const { login, logout } = useUserRegisterComposable()
const { pdServerSelect } = usePDServerComposable()
const { langSelect, getLanguageName } = useLanguageComposable()
const { guildSelect } = useGuildComposable()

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

function doGuildSelect() {
  isOpened.value = false
  guildSelect()
}

function doLogout() {
  isOpened.value = false
  logout()
}

function doLogin() {
  isOpened.value = false
  open()
}

watch(
  () => userStore.markervisibility,
  () => {
    isOpened.value = false
    // reload map to apply new marker visibility
    window.location.href = import.meta.env.VITE_BASE_URL + userStore.getLanguage + '/map'
  },
)
</script>

<template>
  <nav class="flex justify-center items-center px-20">
    <ul class="flex space-x-8 px-4">
      <li>
        <router-link
          :to="{ name: 'Map', params: { lang: userStore.getLanguage } }"
          class="inline-block py-1 px-1 border-b-2 border-transparent font-semibold text-gray-100 hover:border-secondary-300 transition-all"
          :class="{
            '!border-secondary-300': $route.path === `/${userStore.getLanguage}/map`,
          }"
        >
          {{ $t('nav.map') }}
        </router-link>
      </li>
      <!-- <li>
        <router-link
          :to="{ name: 'Gallery', params: { lang: userStore.getLanguage } }"
          class="inline-block py-1 px-1 border-b-2 border-transparent font-semibold text-gray-100 hover:border-secondary-300 transition-all"
          :class="{
            '!border-secondary-300': $route.path === `/${userStore.getLanguage}/gallery`,
          }"
        >
          Gallery
        </router-link>
      </li> -->
      <li>
        <router-link
          :to="{ name: 'Help', params: { lang: userStore.getLanguage } }"
          class="inline-block py-1 px-1 ml-5 border-b-2 border-transparent font-semibold text-gray-100 hover:border-secondary-300 transition-all"
          :class="{
            '!border-secondary-300': $route.path === `/${userStore.getLanguage}/help`,
          }"
        >
          {{ $t('nav.help') }}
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
      <div v-if="!serverName" class="text-xs text-stone-300">{{ $t('server.msg_no_server') }}</div>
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
      <div class="text-sm font-medium text-stone-50">{{ $t('login.button_login') }}</div>
      <div v-if="!serverName" class="text-xs text-stone-300">{{ $t('server.msg_no_server') }}</div>
      <div v-else class="text-xs text-stone-300">{{ serverName }}</div>
    </div>
    <div @click="toggleSidePanel">
      <Icon icon="material-symbols:menu-rounded" class="size-7 ml-2" color="var(--color-white)" />
    </div>
  </div>
  <!-- SidePanel-->
  <VueSidePanel
    v-model="isOpened"
    width="300px"
    panel-color="var(--color-neutral-800)"
    class="z-8888"
  >
    <div class="text-white p-5 pt-25">
      <h2>{{ $t('user.config_title') }}</h2>
      <hr class="py-2 mt-2 border-t border-t-stone-400" />

      <button
        @click="() => doServerSelect()"
        class="flex items-center text-sm font-medium text-white p-2 bg-secondary-700 hover:bg-secondary-800 focus:outline-none w-full rounded-lg mt-2"
      >
        <Icon icon="streamline-plump:world" color="var(--color-stone-200)" class="size-6 mr-2" />
        <div class="flex flex-col">
          <div class="text-left">{{ $t('server.title') }}</div>
          <div class="text-xs text-neutral-300 text-left">{{ serverName }}</div>
        </div>
      </button>

      <button
        @click="() => doLanguageSelect()"
        class="flex items-center text-sm font-medium text-white p-2 bg-secondary-700 hover:bg-secondary-800 focus:outline-none w-full rounded-lg mt-2"
      >
        <Icon icon="mdi:language" color="var(--color-stone-200)" class="size-6 mr-2" />
        <div class="flex flex-col">
          <div class="text-left">{{ $t('language.title') }}</div>
          <div class="text-xs text-neutral-300 text-left">
            {{ getLanguageName(userStore.getLanguage) }}
          </div>
        </div>
      </button>

      <span v-if="hasUser">
        <h2 class="mt-7">{{ $t('guild.menu_title') }}</h2>
        <hr class="mt-2 py-1 border-t border-t-stone-400" />
        <div class="text-xs text-neutral-400 p-1 px-2">
          {{ $t('guild.menu_subtitle') }}
        </div>
        <form class="mt-2 px-4 text-neutral-300">
          <!-- form with radio buttons to select between "Public Markers", "Private Markers", "Guild Markers" -->
          <div class="flex flex-col space-y-2 mt-3">
            <label class="flex items-center">
              <input
                type="radio"
                name="markerType"
                value="public"
                checked
                v-model="userStore.markervisibility"
                class="relative float-left -ms-[1.5rem] me-1 ml-0 mt-0.5 h-5 w-5 appearance-none rounded-full border-2 border-solid border-secondary-500 before:pointer-events-none before:absolute before:h-4 before:w-4 before:scale-0 before:rounded-full before:bg-transparent before:opacity-0 before:shadow-checkbox before:shadow-transparent before:content-[''] after:absolute after:z-[1] after:block after:h-4 after:w-4 after:rounded-full after:content-[''] checked:border-primary checked:before:opacity-[0.16] checked:after:absolute checked:after:left-1/2 checked:after:top-1/2 checked:after:h-[0.625rem] checked:after:w-[0.625rem] checked:after:rounded-full checked:after:border-primary checked:after:bg-primary checked:after:content-[''] checked:after:[transform:translate(-50%,-50%)] hover:cursor-pointer hover:before:opacity-[0.04] hover:before:shadow-black/60 focus:shadow-none focus:outline-none focus:ring-0 focus:before:scale-100 focus:before:opacity-[0.12] focus:before:shadow-black/60 focus:before:transition-[box-shadow_0.2s,transform_0.2s] checked:focus:border-primary checked:focus:before:scale-100 checked:focus:before:shadow-checkbox checked:focus:before:transition-[box-shadow_0.2s,transform_0.2s] rtl:float-right dark:border-neutral-400 dark:checked:border-secondary"
              />
              <span class="ml-2">{{ $t('guild.view_all') }}</span>
            </label>
            <label class="flex items-center">
              <input
                type="radio"
                name="markerType"
                value="me"
                v-model="userStore.markervisibility"
                class="relative float-left -ms-[1.5rem] me-1 ml-0 mt-0.5 h-5 w-5 appearance-none rounded-full border-2 border-solid border-secondary-500 before:pointer-events-none before:absolute before:h-4 before:w-4 before:scale-0 before:rounded-full before:bg-transparent before:opacity-0 before:shadow-checkbox before:shadow-transparent before:content-[''] after:absolute after:z-[1] after:block after:h-4 after:w-4 after:rounded-full after:content-[''] checked:border-primary checked:before:opacity-[0.16] checked:after:absolute checked:after:left-1/2 checked:after:top-1/2 checked:after:h-[0.625rem] checked:after:w-[0.625rem] checked:after:rounded-full checked:after:border-primary checked:after:bg-primary checked:after:content-[''] checked:after:[transform:translate(-50%,-50%)] hover:cursor-pointer hover:before:opacity-[0.04] hover:before:shadow-black/60 focus:shadow-none focus:outline-none focus:ring-0 focus:before:scale-100 focus:before:opacity-[0.12] focus:before:shadow-black/60 focus:before:transition-[box-shadow_0.2s,transform_0.2s] checked:focus:border-primary checked:focus:before:scale-100 checked:focus:before:shadow-checkbox checked:focus:before:transition-[box-shadow_0.2s,transform_0.2s] rtl:float-right dark:border-neutral-400 dark:checked:border-secondary"
              />
              <span class="ml-2">{{ $t('guild.view_own') }}</span>
            </label>
            <label v-if="userStore.getGuildName" class="flex items-center">
              <input
                type="radio"
                name="markerType"
                value="clan"
                v-model="userStore.markervisibility"
                class="relative float-left -ms-[1.5rem] me-1 ml-0 mt-0.5 h-5 w-5 appearance-none rounded-full border-2 border-solid border-secondary-500 before:pointer-events-none before:absolute before:h-4 before:w-4 before:scale-0 before:rounded-full before:bg-transparent before:opacity-0 before:shadow-checkbox before:shadow-transparent before:content-[''] after:absolute after:z-[1] after:block after:h-4 after:w-4 after:rounded-full after:content-[''] checked:border-primary checked:before:opacity-[0.16] checked:after:absolute checked:after:left-1/2 checked:after:top-1/2 checked:after:h-[0.625rem] checked:after:w-[0.625rem] checked:after:rounded-full checked:after:border-primary checked:after:bg-primary checked:after:content-[''] checked:after:[transform:translate(-50%,-50%)] hover:cursor-pointer hover:before:opacity-[0.04] hover:before:shadow-black/60 focus:shadow-none focus:outline-none focus:ring-0 focus:before:scale-100 focus:before:opacity-[0.12] focus:before:shadow-black/60 focus:before:transition-[box-shadow_0.2s,transform_0.2s] checked:focus:border-primary checked:focus:before:scale-100 checked:focus:before:shadow-checkbox checked:focus:before:transition-[box-shadow_0.2s,transform_0.2s] rtl:float-right dark:border-neutral-400 dark:checked:border-secondary"
              />

              <span class="ml-2">{{ $t('guild.view_guild') }}</span>
            </label>
          </div>
        </form>

        <span v-if="userStore.hasGuildsAvail">
          <hr class="py-2 mt-5 border-t border-t-stone-400" />
          <button
            v-if="!userStore.hasGuild"
            @click="() => doGuildSelect()"
            class="flex items-center text-sm font-medium text-white p-2 mt-2 bg-secondary-700 hover:bg-secondary-800 focus:outline-none w-full rounded-lg mt-5"
          >
            <Icon
              icon="solar:shield-bold-duotone"
              color="var(--color-stone-200)"
              class="size-6 mr-2"
            />
            {{ $t('guild.button') }}
          </button>
          <a
            v-else
            @click="() => doGuildSelect()"
            class="flex items-center text-sm font-medium text-white p-2 mt-2 bg-secondary-700 hover:bg-secondary-800 focus:outline-none w-full rounded-lg mt-5"
          >
            <Icon
              icon="solar:shield-bold-duotone"
              color="var(--color-stone-200)"
              class="size-6 mr-2"
            />
            <div class="flex flex-col">
              <div class="text-left">{{ $t('guild.your_guild') }}</div>
              <div class="text-xs text-neutral-300 text-left">
                {{ userStore.getGuildName }}
              </div>
            </div>
          </a>
        </span>
      </span>

      <hr class="py-2 mt-5 border-t border-t-stone-400" />

      <button
        v-if="hasUser"
        @click="() => doLogout()"
        class="flex items-center text-sm font-medium text-white p-2 bg-secondary-800 border border-solid border-primary-500 hover:bg-secondary-900 hover:border-primary-100 focus:outline-none w-full rounded-lg mt-2"
      >
        <Icon icon="icon-park-outline:bye" color="var(--color-stone-200)" class="size-6 mr-2" />
        {{ $t('login.button_logout') }}
      </button>
      <button
        v-if="!hasUser"
        @click="() => doLogin()"
        class="flex items-center text-sm font-medium text-white p-2 bg-secondary-800 border border-solid border-primary-500 hover:bg-secondary-900 hover:border-primary-100 focus:outline-none w-full rounded-lg mt-2"
      >
        <Icon icon="icon-park-outline:bye" color="var(--color-stone-200)" class="size-6 mr-2" />
        {{ $t('login.button_login') }}
      </button>
    </div>
  </VueSidePanel>
</template>
