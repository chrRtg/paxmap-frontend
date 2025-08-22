// src/stores/useMapStore.ts
import { defineStore } from 'pinia'

export const useMapStore = defineStore('map', {
  state: () => ({
    /** @type {L.Map | null} */
    map: null,
    /** @type {typeof L | null} */
    L: null,
    /** @type {[number, number]} */
    currentLoc: [0, 0], // default to [lng, lat]
    /** @type {number} */
    currentZoom: 13, // typical Leaflet default zoom
    /** @type {string} */
    mapname: '', // Name of the current map
  }),
  actions: {
    setMap(mapInstance) {
      this.map = mapInstance
    },
    getMap() {
      return this.map
    },
    setL(LibraryReference) {
      this.L = LibraryReference
    },
    getL() {
      return this.L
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
      this.L = null
      this.currentLoc = [0, 0]
      this.currentZoom = 2
      this.mapname = ''
    },
  },
})
