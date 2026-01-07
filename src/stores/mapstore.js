// src/stores/useMapStore.js
import { shallowRef, ref, nextTick } from 'vue'
import { defineStore } from 'pinia'

export const useMapStore = defineStore('map', {
  state: () => ({
    /** @type {L.Map | null} */
    map: shallowRef([]),
    /** @type {[number, number]} */
    currentLoc: [0, 0], // default to [lng, lat]
    /** @type {number} */
    currentZoom: 13, // typical Leaflet default zoom
    /** @type {string} */
    mapname: '', // Name of the current map
    basemaps: shallowRef([]), // basemap data object
    mapData: shallowRef([]), // all data to be displayed on the map (markers, layers, etc.)
    mapDataFlat: shallowRef([]), // all data to be displayed on the map (markers, layers, etc.)
    mapDataChanged: ref(0), // if data has changed (add/remove marker or selected a server) increment this to trigger updates
    mapCategories: ([]), // hierachical categories of map data
    mapCategoriesLookup: shallowRef([]), // flat
    /**
     * @type {Array<{id: number, region: string, name: string, created_at: string, updated_at: string, position: number | null}>}
     */
    mapGalleryCategories: shallowRef([]), // flat gallery categories
    pdServerList: shallowRef([]), // list of available map servers
    // lookup table for categories by slug
    mapLoaded: ref(false), // whether the map data has been loaded
    mapDataLoaded: ref(false), // whether the map data has been loaded
    highlightLocationId: ref(null), // location id to highlight
    filterstate: ref({}), // state of the map filters
    filterForceShow: ref({ group: null, category: null, cnt: 1 }), //  force to show a category or the whole group
    markerCreateTrigger: ref({ trigger: false, marker: null }), // create a marker on the map
    locationCreateTrigger: ref({ trigger: false, group: null, category: null, latlng: [] }), // whether to show the create location form
    openMarkerInfoTrigger: ref({ trigger: false, e: null }), // whether to show the marker info form
    openMarkerCRUDTrigger: ref({ trigger: false, e: null }), // whether to show the marker CRUD form
  }),
  actions: {
    setMap(mapInstance) {
      this.map = mapInstance
    },
    resizeMap() {
      if (this.map && typeof this.map.invalidateSize === 'function') {
        nextTick(() => {
          this.map.invalidateSize()
        })
      }
    },
    setLocation(coords) {
      this.currentLoc = coords
    },
    setZoom(zoom) {
      this.currentZoom = zoom
    },
    setMapname(name) {
      this.mapname = name
    },
    setMapCategories(categories) {
      this.mapCategories = categories
    },
    setFilterState(filterstate) {
      this.filterstate = filterstate
    },
    setFilterForceShow(group, category) {
      this.filterForceShow = { group: group, category: category, cnt: this.filterForceShow.cnt++ }
    },
    setHighlightLocationId(locid) {
      this.highlightLocationId = locid
    },
    resetMap() {
      this.map = null
      this.currentLoc = [0, 0]
      this.currentZoom = 2
      this.mapname = ''
    },
    fireLocationCreateTrigger(group = null, category = null, latlng = []) {
      this.locationCreateTrigger = { trigger: !this.locationCreateTrigger.trigger, group: group, category: category, latlng: latlng }
    },
    fireOpenMarkerInfoTrigger(e = null) {
      this.openMarkerInfoTrigger = { trigger: !this.openMarkerInfoTrigger.trigger, e: e }
    },
    fireOpenMarkerCRUDTrigger(e = null) {
      this.openMarkerCRUDTrigger = { trigger: !this.openMarkerCRUDTrigger.trigger, e: e }
    },
    fireMarkerCreateTrigger(marker = null) {
      this.markerCreateTrigger = { trigger: !this.markerCreateTrigger.trigger, marker: marker }
    },
  },
  getters: {
    getMap: (state) => state.map,
    getLocation: (state) => state.currentLoc,
    getZoom: (state) => state.currentZoom,
    getMapname: (state) => state.mapname,
    isMapLoaded: (state) => state.loaded,
    getMapDataChanged: (state) => state.mapDataChanged,
    getMapCategories: (state) => state.mapCategories,
    getMapCategoriesLookup: (state) => state.mapCategoriesLookup,
    getMapGalleryCategories: (state) => state.mapGalleryCategories,
    getFilterState: (state) => state.filterstate,
  },
})
