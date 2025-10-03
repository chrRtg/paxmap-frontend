// stores/aside.ts
// This file defines a Pinia store for managing the state of the off-canvas sidebar (aside)
import { defineStore } from 'pinia'

export const useAsideStore = defineStore('aside', {
  state: () => ({
    isAsideOpen: false,
    isMobile: false,
    hasAside: false,
  }),
  getters: {
    asideOpen: (state) => state.isAsideOpen,
    mobile: (state) => state.isMobile,
    asideAvailable: (state) => state.hasAside,
  },
  actions: {
    open() {
      this.isAsideOpen = this.hasAside ? true : false
    },
    close() {
      this.isAsideOpen = false
    },
    toggle() {
      if (this.hasAside) {
        this.isAsideOpen = this.hasAside ? !this.isAsideOpen : this.isAsideOpen
      } else {
        this.isAsideOpen = false
      }
    },
    setIsMobile(val) {
      this.isMobile = val
    },
    setHasAside() {
      this.hasAside = true
      if (window.innerWidth >= 1024) {
        this.open()
      }
    },
    setHasNoAside() {
      this.close()
      this.hasAside = false
    },
  },
})
