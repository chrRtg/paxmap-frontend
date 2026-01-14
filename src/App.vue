<script setup lang="ts">
import { onMounted, onUnmounted } from 'vue'
import { ModalsContainer } from 'vue-final-modal'
import { Icon } from '@iconify/vue'
import { useAsideStore } from '@/stores/aside'
import { useDataLoaderComposable } from '@/components/map/useDataLoader'
import UserMenu from '@/components/user/viewUserNavigation.vue'

const asideStore = useAsideStore()
const { fetchCLFromApi } = useDataLoaderComposable()

const checkSidebarVisibility = () => {
  if (window.innerWidth >= 1024) {
    asideStore.open()
  } else {
    asideStore.close()
  }
}

// Lifecycle hooks
onMounted(() => {
  // Check sidebar visibility on mount
  checkSidebarVisibility()
  fetchCLFromApi()

  // Add resize listener
  window.addEventListener('resize', checkSidebarVisibility)
})

onUnmounted(() => {
  // Clean up resize listener
  window.removeEventListener('resize', checkSidebarVisibility)
})
</script>

<template>
  <div class="flex w-full h-screen overflow-hidden">
    <!-- Sidebar -->
    <aside
      :class="[
        'w-[264px] min-w-[264px] sidebar-transition shadow-2xl z-50 overflow-hidden bg-neutral-800 text-white',
        asideStore.isAsideOpen ? '' : '-ml-[264px]',
      ]"
    >
      <div class="h-full overflow-y-auto overflow-x-hidden">
        <router-view name="sidebar" v-slot="{ Component }">
          <KeepAlive>
            <component :is="Component" />
          </KeepAlive>
        </router-view>
        <!-- <nav class="sticky top-0 bg-pax-brown-dark p-4 text-white">I am sidebar</nav> -->
        <!-- Add sidebar content here -->
      </div>
    </aside>

    <!-- Main Component -->
    <div class="flex flex-col min-h-screen w-full overflow-hidden">
      <!-- Navbar -->
      <nav class="bg-primary-500 min-h-[45px] flex items-center">
        <div class="container-fluid px-0 flex items-center justify-between w-full">
          <div class="flex items-center">
            <!-- Sidebar Toggle Button -->
            <button
              @click="asideStore.toggle()"
              v-if="asideStore.hasAside"
              class="text-white hover:bg-black/20 px-2 py-2 text-lg transition-colors"
              type="button"
            >
              <Icon
                icon="tabler:layout-sidebar-right-expand"
                stroke="{4}"
                :class="['rotate-transition', asideStore.isAsideOpen ? '' : 'rotate-180']"
                class="size-6"
              />
            </button>

            <!-- Brand -->
            <h1>
              <a
                href="#"
                @click.prevent="asideStore.toggle()"
                class="text-white font-bold text-xl p-2 hover:text-white/90 no-underline"
              >
                PaxmaP
              </a>
            </h1>
          </div>
          <UserMenu />
        </div>
      </nav>

      <!-- Main Content -->
      <router-view v-slot="{ Component }">
        <KeepAlive>
          <component :is="Component" />
        </KeepAlive>
      </router-view>

      <ModalsContainer />

      <!-- Footer -->
      <footer class="bg-stone-800 text-gray-300 p-2 text-sm sticky top-[100vh]">
        <p class="mb-0">
          <small>
            <router-link
              :to="{ name: 'Imprint' }"
              class="inline-block py-1 px-1 mr-6 border-b-2 border-transparent font-semibold text-gray-100 hover:border-secondary-300 transition-all"
            >
              {{ $t('nav.imprint') }}
            </router-link>

            <strong
              >&copy; 2026 by
              <a href="https://discord.gg/qPz5JD4NWG" target="_blank" rel="noopener noreferrer"
                >RtgQuack</a
              ></strong
            >&nbsp;

            <i18n-t keypath="nav.footertext">
              <template v-slot:paxlink>
                <a
                  href="https://playpaxdei.com/"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="text-gray-400 hover:text-gray-100 no-underline hover:underline hover:decoration-primary-500"
                  >Pax Dei
                </a>
              </template>
              <template v-slot:mainframelink>
                <a
                  href="https://themainframe.com/"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="text-gray-400 hover:text-gray-100 no-underline hover:underline hover:decoration-primary-500"
                  >MAINFRAME INDUSTRIES</a
                >
              </template>
            </i18n-t>
          </small>
        </p>
      </footer>
    </div>
  </div>
</template>

<style scoped>
/* Custom transition for sidebar */
.sidebar-transition {
  transition: margin-left 0.35s ease-in-out;
}

/* Rotation animation for collapse icon */
.rotate-transition {
  transition: transform 0.3s linear;
}

/* Placeholder styles */
::placeholder {
  color: #cccccc;
  font-style: italic;
}
</style>

<style>
/* Global styles (non-scoped) */
html,
body {
  height: 100%;
  margin: 0;
  padding: 0;
  background-color: var(--color-stone-200);
}

#app {
  height: 100%;
}

/* Custom scoped scrollbar styles */
::-webkit-scrollbar {
  width: 3px;
}

::-webkit-scrollbar-track {
  background: transparent;
}

::-webkit-scrollbar-thumb {
  background-color: var(--color-primary-500);
  border-radius: 20px;
  border: transparent;
}
</style>
