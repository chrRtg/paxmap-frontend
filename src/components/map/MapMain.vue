<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useMapStore } from '@/stores/mapstore'
import { useInitMapComposable } from './useInitMap'
import { APP_CONSTANTS, MAP_CONSTANTS } from '@/constants/constants.js'

const { initMap } = useInitMapComposable()

import 'leaflet/dist/leaflet.css'
import 'leaflet.fullscreen/Control.FullScreen.css'
import 'leaflet-switch-basemap/src/L.switchBasemap.css'
import 'leaflet-control-resetview/src/L.Control.ResetView.css'

const mapStore = useMapStore() // pinia store for map state management

onMounted(() => {
  initMap()
})
</script>

<template>
  <div id="paxmap" class="w-full h-full"></div>
</template>

<style scoped>
#paxmap {
  background-color: var(--color-stone-700);
}
</style>
