import { defineStore } from 'pinia'
import type User from '~/shared/models/User'

export const useActiveSessionStore = defineStore('active-session', {
  state: () => ({
    activeUser: null as User | null,
  }),
  actions: {
    setUser(user: User | null) {
      this.activeUser = user

      useSessionStorage().set('accessToken', user?.accessToken || '')
      useSessionStorage().set('accessTokenExpiresAt', user?.accessTokenExpiresAt.toString() || '')
      useSessionStorage().set('refreshToken', user?.refreshToken || '')
    },
    logout() {
      useSessionStorage().clear()
      this.activeUser = null
    },
  },
})
