import { shallowRef } from 'vue'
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
  const initialMap = shallowRef(null)

  function findBasemapByTechname(techname, basemaps) {
    return basemaps.find((basemap) => basemap.techname === techname)
  }

  function initMap(
    mapName = 'kerys',
    mapCoordinates = [0, 0],
    mapZoom = 2,
  ) {
    const yx = L.latLng
    const xy = function (x, y = 0) {
      if (Array.isArray(x)) {
        return yx(x[1], x[0])
      }
      return yx(y, x)
    }

    const mySimpleCRS = L.extend({}, L.CRS.Simple, {
      transformation: new L.Transformation(1 / 16, 0, 1 / 16, 0),
    })

    const bounds = L.latLngBounds([xy([0, 0]), xy(MAP_CONSTANTS.MAP_SIZE)])

    initialMap.value = L.map('paxmap', {
      crs: mySimpleCRS,
      doubleClickZoom: false,
      maxBounds: bounds,
      minZoom: MAP_CONSTANTS.MIN_ZOOM,
      maxZoom: MAP_CONSTANTS.MAX_ZOOM,
    }).setView([1, 1], 2)

    // Add fullscreen control after map initialization
    L.control.fullscreen({ position: 'topleft' }).addTo(initialMap.value)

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
    mapStore.setMap(initialMap.value)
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

  function handleMapChange(event) {
    mapStore.setMapname(event.layer.options.layername)
  }

  function handleMapZoomChange(event) {
    const map = event.target
    if (map && typeof map.getZoom === 'function') {
      mapStore.setZoom(map.getZoom())
    }
  }

  function handleMapMoveChange(event) {
    const pos = event.target.getCenter()
    mapStore.setLocation([pos.lng, pos.lat])
  }

  return {
    initMap,
  }
}
