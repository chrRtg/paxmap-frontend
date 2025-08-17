<script setup>
import { ref, onMounted } from 'vue'
import 'leaflet/dist/leaflet.css'
import * as L from 'leaflet'

const initialMap = ref(null)

onMounted(() => {
  initialMap.value = L.map('map', {
    attributionControl: false,
  }).setView([50.93517513017162, 6.927445519435881], 16)
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
  }).addTo(initialMap.value)
})
</script>

<template>
  <div id="map" style="height: 100%"></div>
</template>
