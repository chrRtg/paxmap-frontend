import { ref, toRaw, shallowRef } from 'vue'
import { useMapStore } from '@/stores/mapstore'
import { MAP_CONSTANTS } from '@/constants/constants.ts'
import { useStringUtils } from '@/composables/useStringUtils'
import { useEventListener } from '@vueuse/core'

import * as L from 'leaflet'
import 'leaflet.fullscreen'
import 'leaflet-switch-basemap'
import 'leaflet-control-resetview'

export function useInitMapComposable() {
  const mapStore = useMapStore()
  const { reduceString } = useStringUtils()
  const initialMap = shallowRef(null) // Use shallowRef to avoid deep reactivity issues with Leaflet objects

  type Basemap = {
    layer: L.TileLayer
    icon: string
    name: string
    techname: string
    mapid: number
  }

  function findBasemapByTechname(techname: string, basemaps: Basemap[]) {
    return basemaps.find((basemap) => basemap.techname === techname)
  }

  function initMap(
    mapName: string = 'kerys',
    mapCoordinates: number[] = [0, 0],
    mapZoom: number = 2,
  ) {
    const yx = L.latLng
    const xy = function (x: number[] | number, y: number = 0) {
      if (Array.isArray(x)) {
        return yx(x[1], x[0])
      }
      return yx(y, x)
    }

    L.CRS.MySimple = L.extend({}, L.CRS.Simple, {
      transformation: new L.Transformation(1 / 16, 0, 1 / 16, 0),
    })

    const bounds = L.latLngBounds([xy([0, 0]), xy(MAP_CONSTANTS.MAP_SIZE)])

    // here we reference the DOM Object with the id 'paxmap'
    initialMap.value = L.map('paxmap', {
      crs: L.CRS.MySimple,
      fullscreenControl: true,
      doubleClickZoom: false,
      maxBounds: bounds,
      minZoom: MAP_CONSTANTS.MIN_ZOOM,
      maxZoom: MAP_CONSTANTS.MAX_ZOOM,
    }).setView([1, 1], 2)

    const basemaps = [
      {
        layer: L.tileLayer(
          `${MAP_CONSTANTS.MAPTILES_URL}ancien/{z}/{x}/{y}.png?v=${MAP_CONSTANTS.MAP_VERSION}`,
          { attribution: MAP_CONSTANTS.MAP_ATTRIBUTION, layername: reduceString('Ancien') },
        ),
        icon: MAP_CONSTANTS.MAPTILES_URL + '64/pd_ancien.png',
        name: 'Ancien',
        techname: reduceString('Ancien'),
        mapid: 8,
      },
      {
        layer: L.tileLayer(
          `${MAP_CONSTANTS.MAPTILES_URL}kerys/{z}/{x}/{y}.png?v=${MAP_CONSTANTS.MAP_VERSION}`,
          { attribution: MAP_CONSTANTS.MAP_ATTRIBUTION, layername: reduceString('Kerys') },
        ),
        icon: MAP_CONSTANTS.MAPTILES_URL + '64/pd_kerys.png',
        name: 'Kerys',
        techname: reduceString('Kerys'),
        mapid: 9,
      },
      {
        layer: L.tileLayer(
          `${MAP_CONSTANTS.MAPTILES_URL}inis-gallia/{z}/{x}/{y}.png?v=${MAP_CONSTANTS.MAP_VERSION}`,
          { attribution: MAP_CONSTANTS.MAP_ATTRIBUTION, layername: reduceString('Inis-Gallia') },
        ),
        icon: MAP_CONSTANTS.MAPTILES_URL + '64/pd_inis-gallia.png',
        name: 'Inis-Gallia',
        techname: reduceString('Inis-Gallia'),
        mapid: 10,
      },
      {
        layer: L.tileLayer(
          `${MAP_CONSTANTS.MAPTILES_URL}merrie/{z}/{x}/{y}.png?v=${MAP_CONSTANTS.MAP_VERSION}`,
          { attribution: MAP_CONSTANTS.MAP_ATTRIBUTION, layername: reduceString('Merrie') },
        ),
        icon: MAP_CONSTANTS.MAPTILES_URL + '64/pd_merrie.png',
        name: 'Merrie',
        techname: reduceString('Merrie'),
        mapid: 11,
      },
      {
        layer: L.tileLayer(
          `${MAP_CONSTANTS.MAPTILES_URL}lyonesse/{z}/{x}/{y}.png?v=${MAP_CONSTANTS.MAP_VERSION}`,
          { attribution: MAP_CONSTANTS.MAP_ATTRIBUTION, layername: reduceString('Lyonesse') },
        ),
        icon: MAP_CONSTANTS.MAPTILES_URL + '64/pd_lyonesse.png',
        name: 'Lyonesse',
        techname: reduceString('Lyonesse'),
        mapid: 12,
      },
    ]

    const currentMap = findBasemapByTechname(mapName, basemaps)
    if (currentMap) {
      currentMap.layer.addTo(initialMap.value)
      initialMap.value.setView(mapCoordinates, mapZoom)
    } else {
      console.error(`Basemap with techname \`${mapName}\` not found`)
    }

    L.control
      .resetView({
        position: 'topleft',
        title: 'Reset view',
        latlng: [0, 0],
        zoom: 2,
      })
      .addTo(initialMap.value)

    new L.basemapsSwitcher(basemaps, {
      position: 'bottomleft',
    }).addTo(initialMap.value)

    // persist the map state in the store
    mapStore.setMap(initialMap)
    mapStore.setMapname(mapName)
    mapStore.setLocation(mapCoordinates)
    mapStore.setZoom(mapZoom)

    registerMapEvents()
  }

  function registerMapEvents() {
    useEventListener(initialMap.value, 'basemapChange', (evt) => {
      handleMapChange(evt)
    })
    useEventListener(initialMap.value, 'zoomend', (evt) => {
      handleMapZoomChange(evt)
    })
    useEventListener(initialMap.value, 'moveend', (evt) => {
      handleMapMoveChange(evt)
    })
  }

  function handleMapChange(event: Event) {
    // let prevmapname = currentmapname;
    mapStore.setMapname(event.layer.options.layername)
  }

  function handleMapZoomChange(event: Event) {
    mapStore.setZoom(event.target.getZoom())
  }

  function handleMapMoveChange(event: Event) {
    const pos = event.target.getCenter()
    mapStore.setLocation([pos.lng, pos.lat])
  }

  return {
    initMap,
  }
}
