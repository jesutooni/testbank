import { useActiveSessionStore } from '~/stores/activeSession'

export default defineNuxtRouteMiddleware(() => {
  const activeSessionStore = useActiveSessionStore()
  const accessToken = useSessionStorage().get('accessToken')

  if (import.meta.client) {
    if (activeSessionStore.activeUser == null && !accessToken) {
      return navigateTo('/login')
    }
  }
})
