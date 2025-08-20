<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch } from 'vue'
import { ChevronFirst } from 'lucide-vue-next'

import { useAsideStore } from '@/stores/aside'

const asideStore = useAsideStore()

const checkSidebarVisibility = () => {
  if (window.innerWidth >= 500) {
    asideStore.open()
    console.log('desktop ' + window.innerWidth)
  } else {
    asideStore.close()
    console.log('MOBILE ' + window.innerWidth)
  }
}

watch(
  () => asideStore.isAsideOpen,
  (newValue, oldValue) => {
    console.log('Aside state changed:', { newValue, oldValue })
  },
)
watch(
  () => asideStore.hasAside,
  (newValue, oldValue) => {
    console.log('hasAside state changed:', { newValue, oldValue })
  },
)

// Lifecycle hooks
onMounted(() => {
  // Check sidebar visibility on mount
  checkSidebarVisibility()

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
        'w-[264px] min-w-[264px] sidebar-transition shadow-2xl z-50 overflow-hidden bg-stone-700 text-white',
        asideStore.isAsideOpen ? '' : '-ml-[264px]',
      ]"
    >
      <div class="h-full overflow-y-auto overflow-x-hidden">
        <nav class="sticky top-0 bg-pax-brown-dark p-4 text-white">I am sidebar</nav>
        <!-- Add sidebar content here -->
      </div>
    </aside>

    <!-- Main Component -->
    <div class="flex flex-col min-h-screen w-full overflow-hidden">
      <!-- Navbar -->
      <nav class="bg-primary-500 min-h-[48px] flex items-center">
        <div class="container-fluid px-0 flex items-center justify-between w-full">
          <div class="flex items-center">
            <!-- Sidebar Toggle Button -->
            <button
              @click="asideStore.toggle()"
              class="text-white hover:bg-black/20 px-2 py-2 text-lg transition-colors"
              type="button"
            >
              <ChevronFirst
                :class="['rotate-transition', asideStore.isAsideOpen ? '' : 'rotate-180']"
              />
            </button>

            <!-- Brand -->
            <a
              href="#"
              @click.prevent="asideStore.toggle()"
              class="text-white font-bold text-xl hover:text-white/90 no-underline"
            >
              PaxmaP
            </a>
          </div>
          <div>and here someting diffarent</div>
        </div>
      </nav>

      <!-- Main Content -->
      <RouterView />

      <!-- Footer -->
      <footer class="bg-stone-800 text-gray-300 p-2 text-xs">
        <p class="mb-0">
          <small>
            <strong>&copy; 2025 by RtgQuack</strong> - All intellectual property and assets related
            to
            <a
              href="https://playpaxdei.com/en-us"
              target="_blank"
              class="text-gray-400 hover:text-gray-100 no-underline hover:underline hover:decoration-primary-500"
            >
              Pax Dei game
            </a>
            are reserved by
            <a
              href="https://themainframe.com/en/"
              target="_blank"
              class="text-gray-400 hover:text-gray-100 no-underline hover:underline hover:decoration-primary-500"
            >
              MAINFRAME INDUSTRIES </a
            >. This site is fan-made and not affiliated with Pax Dei game or MAINFRAME.
          </small>
        </p>
      </footer>
    </div>
  </div>
</template>

<style scoped>
/* Custom scoped scrollbar styles */
::-webkit-scrollbar {
  width: 3px;
}

::-webkit-scrollbar-track {
  background: transparent;
}

::-webkit-scrollbar-thumb {
  background-color: rgb(67, 38, 14);
  border-radius: 20px;
  border: transparent;
}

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
}

#app {
  height: 100%;
}
</style>
