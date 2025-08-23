// src/stores/useMapStore.ts
import { shallowRef } from 'vue'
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
    mapCategories: shallowRef([]), // categories of map data
    mapCategoriesLookup: shallowRef([]), // lookup table for categories by slug
    currentLanguage: 'en', // current language for the map
    currentServer: null, // current server (if applicable)
  }),
  actions: {
    setMap(mapInstance) {
      this.map = mapInstance
    },
    getMap() {
      return this.map
    },
    setLocation(coords) {
      this.currentLoc = coords
    },
    getLocation() {
      return this.currentLoc
    },
    setZoom(zoom) {
      this.currentZoom = zoom
    },
    getZoom() {
      return this.currentZoom
    },
    setMapname(name) {
      this.mapname = name
    },
    getMapname() {
      return this.mapname
    },
    resetMap() {
      this.map = null
      this.currentLoc = [0, 0]
      this.currentZoom = 2
      this.mapname = ''
    },
  },
})
