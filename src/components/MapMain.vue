<script setup>
import { ref, onMounted } from 'vue'
import { APP_CONSTANTS, MAP_CONSTANTS } from '@/constants/constants.js'
import { useStringUtils } from '@/composables/useStringUtils'

import * as L from 'leaflet'
import 'leaflet.fullscreen'
import 'leaflet-switch-basemap'
import 'leaflet-control-resetview'

import 'leaflet/dist/leaflet.css'
import 'leaflet.fullscreen/Control.FullScreen.css'
import 'leaflet-switch-basemap/src/L.switchBasemap.css'
import 'leaflet-control-resetview/src/L.Control.ResetView.css'

const { reduceString } = useStringUtils()

const initialMap = ref(null)

onMounted(() => {
  initMap()
})

function initMap() {
  if (initialMap.value) {
    initialMap.value.remove()
  }
  ////////////////////////////////////////////////////////////////////////////
  // BASE Source https://github.com/commenthol/leaflet-rastercoords
  //
  // Conversion from (x, y) raster image coordinates to equivalent of latLng
  // Taken from Leaflet tutorial "Non-geographical maps"
  // http://leafletjs.com/examples/crs-simple/crs-simple.html
  ////////////////////////////////////////////////////////////////////////////
  const yx = L.latLng
  const xy = function (x, y) {
    if (L.Util.isArray(x)) {
      // When doing xy([x, y]);
      return yx(x[1], x[0])
    }
    return yx(y, x) // When doing xy(x, y);
  }

  /**
   * Tile 0/0/0 is 256 x 256 px, and so are all other tiles.
   * See https://stackoverflow.com/questions/34638887/leaflet-custom-coordinates-on-image
   * http://leafletjs.com/reference-1.0.3.html#transformation
   * 256 px * 2^4 = 4096 px
   */
  L.CRS.MySimple = L.extend({}, L.CRS.Simple, {
    //                     coefficients: a      b    c     d
    transformation: new L.Transformation(1 / 16, 0, 1 / 16, 0), // Compute a and c coefficients so that  tile 0/0/0 is from [0, 0] to [4096, 4096]
  })

  const bounds = L.latLngBounds([xy(0, 0), xy(MAP_CONSTANTS.MAP_SIZE)])

  initialMap.value = L.map('paxmap', {
    crs: L.CRS.MySimple, // http://leafletjs.com/reference-1.0.3.html#map-crs
    fullscreenControl: true,
    doubleClickZoom: false,
    maxBounds: bounds,
    minZoom: MAP_CONSTANTS.MIN_ZOOM,
    maxZoom: MAP_CONSTANTS.MAX_ZOOM,
  }).setView([1, 1], 2)

  // array with basemaps is in the format understood by L.basemapsSwitcher
  const basemaps = [
    {
      layer: L.tileLayer(
        `${MAP_CONSTANTS.MAPTILES_URL}ancien/{z}/{x}/{y}.png?v=${MAP_CONSTANTS.MAP_VERSION}`,
        {},
      ).addTo(initialMap.value), //DEFAULT MAP
      icon: MAP_CONSTANTS.MAPTILES_URL + '64/pd_ancien.png',
      name: 'Ancien',
      techname: reduceString('Ancien'),
      mapid: 8,
    },
    {
      layer: L.tileLayer(
        `${MAP_CONSTANTS.MAPTILES_URL}kerys/{z}/{x}/{y}.png?v=${MAP_CONSTANTS.MAP_VERSION}`,
        {},
      ),
      icon: MAP_CONSTANTS.MAPTILES_URL + '64/pd_kerys.png',
      name: 'Kerys',
      techname: reduceString('Kerys'),
      mapid: 9,
    },
    {
      layer: L.tileLayer(
        `${MAP_CONSTANTS.MAPTILES_URL}inis-gallia/{z}/{x}/{y}.png?v=${MAP_CONSTANTS.MAP_VERSION}`,
        {},
      ),
      icon: MAP_CONSTANTS.MAPTILES_URL + '64/pd_inis-gallia.png',
      name: 'Inis-Gallia',
      techname: reduceString('Inis-Gallia'),
      mapid: 10,
    },
    {
      layer: L.tileLayer(
        `${MAP_CONSTANTS.MAPTILES_URL}merrie/{z}/{x}/{y}.png?v=${MAP_CONSTANTS.MAP_VERSION}`,
        {},
      ),
      icon: MAP_CONSTANTS.MAPTILES_URL + '64/pd_merrie.png',
      name: 'Merrie',
      techname: reduceString('Merrie'),
      mapid: 11,
    },
    {
      layer: L.tileLayer(
        `${MAP_CONSTANTS.MAPTILES_URL}lyonesse/{z}/{x}/{y}.png?v=${MAP_CONSTANTS.MAP_VERSION}`,
        {},
      ),
      icon: MAP_CONSTANTS.MAPTILES_URL + '64/pd_lyonesse.png',
      name: 'Lyonesse',
      techname: reduceString('Lyonesse'),
      mapid: 12,
    },
  ]

  // adds a reset switch to reset the map view to a defined position and zoom level
  L.control
    .resetView({
      position: 'topleft',
      title: 'Reset view',
      latlng: [0, 0],
      zoom: 2,
    })
    .addTo(initialMap.value)

  // array with basemaps is in the format understood by L.basemapsSwitcher
  // https://github.com/clavijojuan/L.switchBasemap
  new L.basemapsSwitcher(basemaps, {
    position: 'bottomleft',
  }).addTo(initialMap.value)
}
</script>

<template>
  <div id="paxmap" class="w-full h-full bg-sidebar"></div>
</template>

<style scoped>
#paxmap {
  background-color: var(--sidebar);
}
</style>
