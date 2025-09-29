<!-- eslint-disable vue/block-lang -->
<script setup>
import { onActivated } from 'vue'
import { useAsideStore } from '@/stores/aside'
import { useHead } from '@unhead/vue'

const asideStore = useAsideStore()

useHead({
  title: 'PaxmaP Gallery - Interactive Gallery for Pax Dei MMO',
  meta: [
    {
      name: 'description',
      content:
        'PaxmaP is the ultimate interactive map for the Pax Dei MMO. Discover locations, resources, and secrets across Merrie, Kerys, Inis Gallia, Lyonesse, and Ancien.',
    },
  ],
})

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
