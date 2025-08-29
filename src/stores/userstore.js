import { defineStore } from 'pinia'
import { useStorage } from '@vueuse/core'


export const useUserStore = defineStore('userStore', {
  state: () => ({
    filterstate: useStorage('filterstate', []),
    history: useStorage('history', []),
  }),
  actions: {
    setFilterState(filterstate) {
      this.filterstate = filterstate
    },
    setHistory(history) {
      this.history = history
    },
  },
  getters: {
    getFilterState: (state) => state.filterstate,
    getHistory: (state) => state.history,
  },
})

