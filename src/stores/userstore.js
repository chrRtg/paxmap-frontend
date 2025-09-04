import { defineStore } from 'pinia'
import { useStorage } from '@vueuse/core'


export const useUserStore = defineStore('userStore', {
  state: () => ({
    filterstate: useStorage('filterstate', []),
    history: useStorage('history', []),
    atok: useStorage('atok', ''),
    username: useStorage('username', ''),
    avatar: useStorage('avatar', ''),
  }),
  actions: {
    setFilterState(filterstate) {
      this.filterstate = filterstate
    },
    setHistory(history) {
      this.history = history
    },
    setAtok(atok) {
      this.atok = atok
    },
    setUserName(username) {
      this.username = username
    },
    setAvatar(avatar) {
      this.avatar = avatar
    }
  },
  getters: {
    getFilterState: (state) => state.filterstate,
    getHistory: (state) => state.history,
    getAtok: (state) => state.atok,
    getUserName: (state) => state.username,
    getAvatar: (state) => state.avatar,
  },
})

