<!-- eslint-disable vue/block-lang -->
<script setup>
import { onActivated } from 'vue'
import { useAsideStore } from '@/stores/aside'
const asideStore = useAsideStore()

onActivated(() => {
  asideStore.setHasNoAside()
})
</script>

<template>
  <div>
    <h1>Gallery View</h1>
    <button
      @click="asideStore.toggle()"
      class="px-4 py-2 bg-primary-500 text-white rounded hover:bg-primary-600"
    >
      Toggle Aside
    </button>
    <button
      @click="asideStore.setHasAside()"
      class="px-4 py-2 bg-primary-500 text-white rounded hover:bg-primary-600"
    >
      Has Aside
    </button>
    <button
      @click="asideStore.setHasNoAside()"
      class="px-4 py-2 bg-primary-500 text-white rounded hover:bg-primary-600"
    >
      NO Aside
    </button>
    <!-- Gallery content here -->
  </div>
</template>
