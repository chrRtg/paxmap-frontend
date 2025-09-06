import { defineStore } from 'pinia'
import { useStorage } from '@vueuse/core'

export const useUserStore = defineStore('userStore', {
  state: () => ({
    filterstate: useStorage('filterstate', []),
    history: useStorage('history', []),
    server: useStorage('server', ''),
    lastpos: useStorage('lastpos', {}),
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
    setLastPos(lastpos) {
      this.lastpos = lastpos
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
    getLastPos: (state) => state.lastpos,
    getAtok: (state) => state.atok,
    getUserName: (state) => state.username,
    getAvatar: (state) => state.avatar,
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

