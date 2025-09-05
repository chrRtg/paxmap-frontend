import { defineStore } from 'pinia'
import { useStorage } from '@vueuse/core'

export const useUserStore = defineStore('userStore', {
  state: () => ({
    filterstate: useStorage('filterstate', []),
    history: useStorage('history', []),
    atok: useStorage('atok', '', sessionStorage),
    username: useStorage('username', ''),
    avatar: useStorage('avatar', ''),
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
    setAtok(atok) {
      this.atok = atok
    },
    setUserName(username) {
      this.username = username
    },
    setAvatar(avatar) {
      this.avatar = avatar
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
    getAtok: (state) => state.atok,
    getUserName: (state) => state.username,
    getAvatar: (state) => state.avatar,
    getUser: (state) => state.user,
    getPermissions: (state) => state.permissions,
    getRoles: (state) => state.roles,
  },
})

