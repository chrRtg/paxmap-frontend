import { toRaw, nextTick, watch } from 'vue'
import { MAP_CONSTANTS } from '@/constants/constants.ts'
import { useMapStore } from '@/stores/mapstore'
import { useUserStore } from '@/stores/userstore'
import { useStringUtils } from '@/composables/useStringUtils'
import { useEventListener } from '@vueuse/core'
import { useMapFilterComposable } from '@/components/map/useMapFilter'
import { usePDServerComposable } from '@/components/map/usePDServer'
import { useRouter } from 'vue-router'
import { toast } from 'vue3-toastify'
import { useI18n } from 'vue-i18n'

// default import: plugins such as L.switchBasemap add members to this object later,
// which a namespace import does not show in the production build
import L from 'leaflet'
import { FullScreen } from 'leaflet.fullscreen'
import '@chrRtg/L.switchBasemap/src/L.switchBasemap.js'
import 'leaflet-control-resetview'

export function useInitMapComposable() {
  const { reduceString } = useStringUtils()
  const mapStore = useMapStore()
  const userStore = useUserStore()
  const { pdServerSet } = usePDServerComposable()
  const { hideMap, renderFilterState } = useMapFilterComposable()
  const router = useRouter()
  const { t } = useI18n()

  /**
   * Make the marker with the given location ID briefly "ri1ple" to highlight it
   *
   * @param {number} newLocId - The location ID to highlight
   */
  watch(() => mapStore.highlightLocationId, (newLocId) => {
    if (newLocId) {
      nextTick(() => {
        const elements = document.getElementsByClassName(`lid-${newLocId}`);
        for (let i = 0; i < elements.length; i++) {
          elements[i].classList.add('marker_ripple');
          setTimeout(() => {
            elements[i].classList.remove('marker_ripple');
          }, 10000); // remove highlight after 5 seconds
        }
      });
    }
  })


  /**
   * Initialize the map location and zoom based on user history
   */
  function initMapLocation() {
    const mapname = userStore.getMapHistoryCurrentMapname
    const mapdata = userStore.getMapHistoryMap

    if (mapdata && mapdata.location && mapdata.zoom) {
      mapStore.setZoom(mapdata.zoom)
      mapStore.setLocation(mapdata.location)
      mapStore.setMapname(mapname)
    } else {
      // default location if no history
      mapStore.setZoom(2)
      mapStore.setLocation([0, 0])
      mapStore.setMapname('kerys')
      persistMapState() // transfer flat mapStore values to userStore.maphistory
    }
  }

  /**
   * Initialize the Leaflet map
   * - set initial view
   * - add basemaps
   * - add controls
   * - register event listeners
   * - persist map state in the store on changes
   * - restore map state from user history if available
   * @returns {void}
   */
  function initMap() {
    initMapLocation() // ensure map location is set from history or from default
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
    new FullScreen({ position: 'topleft' }).addTo(initialMap)

    const basemaps = [
      {
        layer: L.tileLayer(
          `${import.meta.env.VITE_MAPTILES_URL}map_tiles/ancien/{z}/{x}/{y}.webp?v=${MAP_CONSTANTS.MAP_VERSION}`,
          { attribution: MAP_CONSTANTS.MAP_ATTRIBUTION, layername: reduceString('Ancien') },
        ),
        icon: import.meta.env.VITE_MAPTILES_URL + 'map_tiles/64/pd_ancien.webp',
        name: 'Ancien',
        techname: reduceString('Ancien'),
        mapid: 8,
      },
      {
        layer: L.tileLayer(
          `${import.meta.env.VITE_MAPTILES_URL}map_tiles/kerys/{z}/{x}/{y}.webp?v=${MAP_CONSTANTS.MAP_VERSION}`,
          { attribution: MAP_CONSTANTS.MAP_ATTRIBUTION, layername: reduceString('Kerys') },
        ),
        icon: import.meta.env.VITE_MAPTILES_URL + 'map_tiles/64/pd_kerys.webp',
        name: 'Kerys',
        techname: reduceString('Kerys'),
        mapid: 9,
      },
      {
        layer: L.tileLayer(
          `${import.meta.env.VITE_MAPTILES_URL}map_tiles/inis-gallia/{z}/{x}/{y}.webp?v=${MAP_CONSTANTS.MAP_VERSION}`,
          { attribution: MAP_CONSTANTS.MAP_ATTRIBUTION, layername: reduceString('Inis-Gallia') },
        ),
        icon: import.meta.env.VITE_MAPTILES_URL + 'map_tiles/64/pd_inis-gallia.webp',
        name: 'Inis-Gallia',
        techname: reduceString('Inis-Gallia'),
        mapid: 10,
      },
      {
        layer: L.tileLayer(
          `${import.meta.env.VITE_MAPTILES_URL}map_tiles/merrie/{z}/{x}/{y}.webp?v=${MAP_CONSTANTS.MAP_VERSION}`,
          { attribution: MAP_CONSTANTS.MAP_ATTRIBUTION, layername: reduceString('Merrie') },
        ),
        icon: import.meta.env.VITE_MAPTILES_URL + 'map_tiles/64/pd_merrie.webp',
        name: 'Merrie',
        techname: reduceString('Merrie'),
        mapid: 11,
      },
      {
        layer: L.tileLayer(
          `${import.meta.env.VITE_MAPTILES_URL}map_tiles/lyonesse/{z}/{x}/{y}.webp?v=${MAP_CONSTANTS.MAP_VERSION}`,
          { attribution: MAP_CONSTANTS.MAP_ATTRIBUTION, layername: reduceString('Lyonesse') },
        ),
        icon: import.meta.env.VITE_MAPTILES_URL + 'map_tiles/64/pd_lyonesse.webp',
        name: 'Lyonesse',
        techname: reduceString('Lyonesse'),
        mapid: 12,
      },
    ]

    mapStore.basemaps = basemaps

    const currentMap = findBasemapByTechname(mapStore.getMapname, basemaps)
    if (currentMap) {
      currentMap.layer.addTo(initialMap)
      initialMap.setView(mapStore.getLocation, mapStore.getZoom)
    } else {
      console.error(`Basemap with techname \`${mapStore.getMapname}\` not found`)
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

    registerMapEvents(initialMap)
  }

  /**
   * Register map events
   * @param {*} L.map
   */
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

  /**
   * Persist the current map state (location, zoom, mapname) in the user map-history store
   */
  function persistMapState() {
    userStore.setMapHistoryCurrentMapname(mapStore.getMapname)

    const mapdata = {
      location: toRaw(mapStore.getLocation),
      zoom: mapStore.getZoom
    }
    userStore.setMapHistoryMap(mapStore.getMapname, mapdata)
  }

  /**
   * Handle map change event
   * @param {*} event basemapChange
   */
  function handleMapChange(event) {
    const currmap = mapStore.getMapname
    const newmap = event.layer.options.layername

    mapStore.setMapname(newmap)
    hideMap(currmap)
    restoreMap(newmap)
    renderFilterState()
  }

  /**
   * Restore the map location and zoom from user map-history
   * @param {*} mapname
   */
  function restoreMap(mapname) {
    const mapdata = userStore.getMapHistoryMaps[mapname]

    if (mapdata && mapdata.location && mapdata.zoom) {
      mapStore.map.setView(mapdata.location, mapdata.zoom)
    }
  }

  /**
   * Handle map zoom change event
   * @param {*} event zoomend
   */
  function handleMapZoomChange(event) {
    const map = event.target
    if (map && typeof map.getZoom === 'function') {
      mapStore.setZoom(map.getZoom())
      persistMapState()
    }
  }

  /**
   * Handle map move change event
   * @param {*} event moveend
   */
  function handleMapMoveChange(event) {
    const pos = event.target.getCenter()
    mapStore.setLocation([pos.lat, pos.lng])
    persistMapState()
  }

  /**
   * Jump to a specific location on a map/server by location ID
   *
   * - if the location is server specific and not the current server, switch the server
   * - if the location is on a different map, switch the map
   * - set the map view to the location coordinates
   * - ensure the location's category is visible in the filter
   *
   * @param {*} locid
   * @returns
   */
  function reqestMapLocation(locid) {
    if (!locid || Number.isInteger(Number(locid)) === false) {
      return
    }

    const location = mapStore.mapDataFlat[locid]
    if (!location) {
      toast.error(t('message.info.loc_not_found', { msg: locid }))
      return
    }


    nextTick(async () => {
      // This code runs after the DOM has updated to avoid conflcits with other updates and data sources
      // if location is specific to a server and not the current selected server, switch the server
      let serverSwitched = false
      if (location.pdserver_id && location.cattype_mapspec && userStore.server.id !== location.pdserver_id) {
        pdServerSet(location.pdserver_id)
        serverSwitched = true
      }


      if (mapStore.mapname !== location.mapname) {
        switchMap(location.mapname)
      }

      nextTick(() => {
        // wait for the map to switch before setting the view
        //mapStore.map.setView([location.lat, location.lon], 4)

        // let the filter know we want to see this location type
        mapStore.setFilterForceShow(location.cattype_slug, location.cat_slug)

        mapStore.map.setView([location.lat, location.lon], 6)

      })

      nextTick(async () => {
        // let the marker blink or some other bg anmation, fire the watcher
        mapStore.setHighlightLocationId(locid)

        // Show toast after all DOM updates are complete
        if (serverSwitched) {
          setTimeout(() => {
            toast.warning(t('message.info.loc_switched', { msg: userStore.server.name }), {
              autoClose: 15000
            })
          }, 100)
        }

      })
    })

    // Remove the id from the URL, staying on the same route/component
    router.replace({ path: '/map' }) // does not reload the page

  }


  /**
 * External trigger to trigger click event  L.switchBasemap to change the map in a compatible manner
 *
 * requires patched L.switchBasemap with ID for the element the click event is attached to
 *
 * @param {E} name
 */
  function switchMap(name) {
    const myElement = document.getElementById('LSwitchBasemap-' + name);
    if (myElement) {
      triggerEvent(myElement, 'click');
      myElement.classList.remove('hidden'); // show the current map element
    }
  }

  /**
   * find a basemap by its techname
   * Utility function
   *
   * @param {*} techname
   * @param {*} basemaps
   * @returns
   */
  function findBasemapByTechname(techname, basemaps) {
    return basemaps.find((basemap) => basemap.techname === techname)
  }

  /**
 * Event Dispatcher
 *
 * Anwendung:
 *   const myElement = document.getElementById('my-element');
 *   myElement.addEventListener('click', e => console.log(e.detail));
 *   triggerEvent(myElement, 'click', { username: 'bob' });
 *
 * Credits: https://www.30secondsofcode.org/js/s/trigger-event/
 *
 * @param {*} el
 * @param {*} eventType
 * @param {*} detail
 * @returns
 */
  const triggerEvent = (el, eventType, detail) =>
    el.dispatchEvent(new CustomEvent(eventType, { detail }));
  ;
  return {
    initMap,
    initMapLocation,
    reqestMapLocation,
  }
}
