import { api } from '~/utils/api'

export default defineNuxtRouteMiddleware(async to => {
  if (to.path === '/login') return
  const authorized = useState('authorized', () => false)
  if (authorized.value) return
  try {
    await api('/api/auth/session')
    authorized.value = true
  } catch {
    return navigateTo('/login')
  }
})
