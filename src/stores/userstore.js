import { defineStore } from 'pinia'
import { useStorage } from '@vueuse/core'

export const useUserStore = defineStore('userStore', {
  state: () => ({
    filterstate: useStorage('filterstate', []),
    history: useStorage('history', []),
    server: useStorage('server', {
      id: 0,
      name: '',
    }),
    language: useStorage('language', 'en'),
    maphistory: useStorage('maphistory', {
      "name": "",
      "maps": {}
    }, localStorage, { mergeDefaults: true }),
    atok: useStorage('atok', '', sessionStorage),
    username: useStorage('username', ''),
    user: useStorage('user', {}),
    permissions: useStorage('permissions', {}),
    roles: useStorage('rights', []),
  }),
  actions: {
    setFilterState(filterstate) {
      this.filterstate = filterstate
    },
    setHistory(history) {
      this.history = history
    },
    setServer: function (server) {
      this.server = server
    },
    setLanguage(language) {
      this.language = language
    },
    setMapHistory(maphistory) {
      this.maphistory = maphistory
      console.log('Set maphistory to', this.maphistory)
    },
    setMapHistoryLastmap(lastmap) {
      this.maphistory.lastmap = lastmap
    },
    setMapHistoryMap(mapname, mapdata) {
      this.maphistory.maps[mapname] = mapdata
    },
    getMapHistoryMapdataByName(mapname) {
      return this.maphistory.maps[mapname]
    },
    setAtok(atok) {
      this.atok = atok
    },
    setUserName(username) {
      this.username = username
    },
    setUser(user) {
      this.user = user
    },
    setPermissions(permissions) {
      this.permissions = permissions
    },
    setRoles(roles) {
      this.roles = roles
    },
  },
  getters: {
    getFilterState: (state) => state.filterstate,
    getHistory: (state) => state.history,
    getServer: (state) => state.server,
    getLanguage: (state) => state.language,
    getMapHistory: (state) => state.maphistory,
    getMapHistoryLastmap: (state) => {
      return state.maphistory.lastmap || ''
    },
    getMapHistoryMaps: (state) => {
      return state.maphistory.maps || {}
    },
    getAtok: (state) => state.atok,
    getUser: (state) => state.user,
    getPermissions: (state) => state.permissions,
    getRoles: (state) => state.roles,
    getUserName: (state) => {
      if (state.user && state.user.name) {
        return state.user.name
      } else {
        return null
      }
    },
    getAvatar: (state) => {
      if (state.user && state.user.social_avatar) {
        return state.user.social_avatar
      } else {
        return null
      }
    },
    hasUser: (state) => {
      if (state.user && Object.keys(state.user).length > 0) {
        return true
      } else {
        return false
      }
    }
  },
})

