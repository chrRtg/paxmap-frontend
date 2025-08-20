<script setup lang="ts">
import { ref, onMounted, watch } from 'vue'
import { useMapStore } from '@/stores/mapstore'
import { useInitMapComposable } from './useInitMap'
import { APP_CONSTANTS, MAP_CONSTANTS } from '@/constants/constants.js'
import { useMultiFetch, ApiResult } from '@/composables/useMultiFetch'

const { initMap } = useInitMapComposable()

import 'leaflet/dist/leaflet.css'
import 'leaflet.fullscreen/Control.FullScreen.css'
import 'leaflet-switch-basemap/src/L.switchBasemap.css'
import 'leaflet-control-resetview/src/L.Control.ResetView.css'

const mapStore = useMapStore() // pinia store for map state management

const urls = [
  'https://jsonplaceholder.typicode.com/posts',
  'https://jsonplaceholder.typicode.com/posts/1/comments',
  'https://jsonplaceholder.typicode.com/users',
]

const { results, loading, fetchData } = useMultiFetch(urls)

async function init() {
  await fetchData()

  // log errors from within the component
  results.value.forEach((r, i) => {
    if (!r.success) {
      console.error(`Endpoint ${i + 1} failed:`, r.error)
    }
  })

  // only call loadMap if ALL were successful
  const allSuccessful = results.value.every((r) => r.success)
  if (allSuccessful) {
    initMap()
  }
}

onMounted(() => {
  init()
})
</script>

<template>
  <div>
    <div v-if="loading">Loading...</div>
    <!--
    <div v-else>
      <h2>Fetched Data</h2>
      <div v-for="(result, i) in results" :key="i">
        <h3>Endpoint {{ i + 1 }}</h3>
        <div v-if="result.success">
          <pre>{{ result.data }}</pre>
        </div>
        <div v-else class="error"><strong>Error:</strong> {{ result.error }}</div>
      </div>
    </div>
    //-->
  </div>
  <div id="paxmap" class="w-full h-full"></div>
</template>

<style scoped>
#paxmap {
  background-color: var(--color-stone-700);
}
</style>
