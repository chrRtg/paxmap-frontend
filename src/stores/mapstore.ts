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
    setMap(mapInstance: L.Map | null) {
      this.map = mapInstance
    },
    getMap() {
      return this.map
    },
    setL(LibraryReference: typeof L | null) {
      this.L = LibraryReference
    },
    getL() {
      return this.L
    },
    setLocation(coords: [number, number]) {
      this.currentLoc = coords
    },
    getLocation() {
      return this.currentLoc
    },
    setZoom(zoom: number) {
      this.currentZoom = zoom
    },
    getZoom() {
      return this.currentZoom
    },
    setMapname(name: string) {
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
