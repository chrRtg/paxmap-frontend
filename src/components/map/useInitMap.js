import { shallowRef, toRaw } from 'vue'
import { useMapStore } from '@/stores/mapstore'
import { MAP_CONSTANTS } from '@/constants/constants.ts'
import { useStringUtils } from '@/composables/useStringUtils'
import { useEventListener } from '@vueuse/core'
import { useMapFilterComposable } from '@/components/map/useMapFilter'
import { useUserStore } from '@/stores/userstore'

import * as L from 'leaflet'
import 'leaflet.fullscreen'
import 'leaflet-switch-basemap'
import 'leaflet-control-resetview'

export function useInitMapComposable() {
  const { reduceString } = useStringUtils()
  const mapStore = useMapStore()
  const userStore = useUserStore()
  const initialMap = shallowRef(null)
  const { hideMap, renderFilterState } = useMapFilterComposable()

  function findBasemapByTechname(techname, basemaps) {
    return basemaps.find((basemap) => basemap.techname === techname)
  }

  function initMap(
    // tbd ## get these from user settings or from parameter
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

    const initialMap = L.map('paxmap', {
      crs: mySimpleCRS,
      doubleClickZoom: false,
      maxBounds: bounds,
      minZoom: MAP_CONSTANTS.MIN_ZOOM,
      maxZoom: MAP_CONSTANTS.MAX_ZOOM,
    }).setView([1, 1], 2)

    // Add fullscreen control after map initialization
    L.control.fullscreen({ position: 'topleft' }).addTo(initialMap)

    const basemaps = [
      {
        layer: L.tileLayer(
          `${import.meta.env.VITE_MAPTILES_URL}map_tiles/ancien/{z}/{x}/{y}.png?v=${MAP_CONSTANTS.MAP_VERSION}`,
          { attribution: MAP_CONSTANTS.MAP_ATTRIBUTION, layername: reduceString('Ancien') },
        ),
        icon: import.meta.env.VITE_MAPTILES_URL + 'map_tiles/64/pd_ancien.png',
        name: 'Ancien',
        techname: reduceString('Ancien'),
        mapid: 8,
      },
      {
        layer: L.tileLayer(
          `${import.meta.env.VITE_MAPTILES_URL}map_tiles/kerys/{z}/{x}/{y}.png?v=${MAP_CONSTANTS.MAP_VERSION}`,
          { attribution: MAP_CONSTANTS.MAP_ATTRIBUTION, layername: reduceString('Kerys') },
        ),
        icon: import.meta.env.VITE_MAPTILES_URL + 'map_tiles/64/pd_kerys.png',
        name: 'Kerys',
        techname: reduceString('Kerys'),
        mapid: 9,
      },
      {
        layer: L.tileLayer(
          `${import.meta.env.VITE_MAPTILES_URL}map_tiles/inis-gallia/{z}/{x}/{y}.png?v=${MAP_CONSTANTS.MAP_VERSION}`,
          { attribution: MAP_CONSTANTS.MAP_ATTRIBUTION, layername: reduceString('Inis-Gallia') },
        ),
        icon: import.meta.env.VITE_MAPTILES_URL + 'map_tiles/64/pd_inis-gallia.png',
        name: 'Inis-Gallia',
        techname: reduceString('Inis-Gallia'),
        mapid: 10,
      },
      {
        layer: L.tileLayer(
          `${import.meta.env.VITE_MAPTILES_URL}map_tiles/merrie/{z}/{x}/{y}.png?v=${MAP_CONSTANTS.MAP_VERSION}`,
          { attribution: MAP_CONSTANTS.MAP_ATTRIBUTION, layername: reduceString('Merrie') },
        ),
        icon: import.meta.env.VITE_MAPTILES_URL + 'map_tiles/64/pd_merrie.png',
        name: 'Merrie',
        techname: reduceString('Merrie'),
        mapid: 11,
      },
      {
        layer: L.tileLayer(
          `${import.meta.env.VITE_MAPTILES_URL}map_tiles/lyonesse/{z}/{x}/{y}.png?v=${MAP_CONSTANTS.MAP_VERSION}`,
          { attribution: MAP_CONSTANTS.MAP_ATTRIBUTION, layername: reduceString('Lyonesse') },
        ),
        icon: import.meta.env.VITE_MAPTILES_URL + 'map_tiles/64/pd_lyonesse.png',
        name: 'Lyonesse',
        techname: reduceString('Lyonesse'),
        mapid: 12,
      },
    ]

    mapStore.basemaps = basemaps

    const currentMap = findBasemapByTechname(mapName, basemaps)
    if (currentMap) {
      currentMap.layer.addTo(initialMap)
      initialMap.setView(mapCoordinates, mapZoom)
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
      .addTo(initialMap)

    new L.basemapsSwitcher(basemaps, {
      position: 'bottomleft',
    }).addTo(initialMap)

    // persist the map state in the store
    mapStore.setMap(initialMap)
    mapStore.setMapname(mapName)
    mapStore.setLocation(mapCoordinates)
    mapStore.setZoom(mapZoom)

    registerMapEvents(initialMap)
  }

  function registerMapEvents(initialMap) {
    useEventListener(initialMap, 'basemapChange', (evt) => {
      handleMapChange(evt)
    })
    useEventListener(initialMap, 'zoomend', (evt) => {
      handleMapZoomChange(evt)
    })
    useEventListener(initialMap, 'moveend', (evt) => {
      handleMapMoveChange(evt)
    })
  }

  function persistMapState() {
    // const m = toRaw(userStore.getMapHistoryMapdataByName(mapStore.getMapname))
    userStore.setMapHistoryLastmap(mapStore.getMapname)

    const mapdata = {
      location: toRaw(mapStore.getLocation),
      zoom: mapStore.getZoom
    }
    userStore.setMapHistoryMap(mapStore.getMapname, mapdata)
  }

  function handleMapChange(event) {
    const currmap = mapStore.getMapname
    const newmap = event.layer.options.layername
    mapStore.setMapname(newmap)
    persistMapState()
    hideMap(currmap)
    renderFilterState()
  }

  function handleMapZoomChange(event) {
    const map = event.target
    if (map && typeof map.getZoom === 'function') {
      mapStore.setZoom(map.getZoom())
      persistMapState()
    }
  }

  function handleMapMoveChange(event) {
    const pos = event.target.getCenter()
    mapStore.setLocation([pos.lng, pos.lat])
    persistMapState()
  }

  return {
    initMap,
  }
}
