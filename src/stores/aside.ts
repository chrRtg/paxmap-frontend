// stores/aside.ts
// This file defines a Pinia store for managing the state of the off-canvas sidebar (aside)
import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useAsideStore = defineStore('aside', () => {
  const isAsideOpen = ref(false)
  const isMobile = ref(false)
  const hasAside = ref(true)

  function open() {
    isAsideOpen.value = hasAside.value ? true : false
  }
  function close() {
    isAsideOpen.value = false
  }
  function toggle() {
    if (hasAside.value) {
      isAsideOpen.value = hasAside.value ? !isAsideOpen.value : isAsideOpen.value
    } else {
      isAsideOpen.value = false
    }
  }
  function setIsMobile(val: boolean) {
    isMobile.value = val
  }
  function setHasAside() {
    hasAside.value = true
    open()
  }
  function setHasNoAside() {
    close()
    hasAside.value = false
  }

  return {
    isAsideOpen,
    isMobile,
    open,
    close,
    toggle,
    setIsMobile,
    setHasAside,
    setHasNoAside,
    hasAside,
  }
})
