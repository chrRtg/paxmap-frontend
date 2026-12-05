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
    loginPending: useStorage('loginpending', false, sessionStorage), // set when returning from the login
    username: useStorage('username', ''),
    user: useStorage('user', {}),
    permissions: useStorage('permissions', {}),
    roles: useStorage('rights', []),
    guild: useStorage('guild', {
      id: 0,
      name: '',
    }),
    markervisibility: useStorage('markervisibility', 'public'), // public, guild, private
    directlocation: useStorage('directlocation', null),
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
    },
    setMapHistoryCurrentMapname(lastmap) {
      this.maphistory.name = lastmap
    },
    setMapHistoryMap(mapname, mapdata) {
      this.maphistory.maps[mapname] = mapdata
    },
    setLoginPending(loginPending) {
      this.loginPending = loginPending
    },
    clearUser() {
      this.username = ''
      this.user = {}
      this.permissions = {}
      this.roles = []
      this.guild = []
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
    setGuild(guild) {
      this.guild = guild
    },
    setMarkervisibility(markervisibility) {
      this.markervisibility = markervisibility
    },
    setDirectlocation(directlocation) {
      this.directlocation = directlocation
    }
  },
  getters: {
    getFilterState: (state) => state.filterstate,
    getHistory: (state) => state.history,
    getServer: (state) => state.server,
    getLanguage: (state) => state.language,
    getMapHistory: (state) => state.maphistory,
    getMapHistoryCurrentMapname: (state) => {
      return state.maphistory.name || ''
    },
    getMapHistoryMaps: (state) => {
      return state.maphistory.maps || {}
    },
    getMapHistoryMap: (state) => {
      return state.maphistory.maps[state.maphistory.name] || ''
    },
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
    },
    getGuildName: (state) => {
      if (state.guild && state.guild.name) {
        return state.guild.name
      } else {
        return null
      }
    },
    getGuildId: (state) => {
      if (state.guild && state.guild.id) {
        return state.guild.id
      } else {
        return null
      }
    },
    hasGuild: (state) => {
      if (state.guild && state.guild.id === 0) {
        return false
      } else if (!state.guild || (Array.isArray(state.guild) && state.guild.length === 0)) {
        return false
      } else {
        return true
      }
    },
    hasGuildsAvail(state) {
      if (state.user.guild_list !== undefined && state.user.guild_list.length > 0) {
        return true
      }
      return false
    },
    getMarkervisibility: (state) => state.markervisibility, // public, guild, private
    getDirectlocation: (state) => state.directlocation,
  },
})

