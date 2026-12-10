export const api = $fetch.create({
  onResponseError({ response }) {
    if (response.status === 401 && useRoute().path !== '/login') navigateTo('/login')
  },
})

export function errorMessage(error: unknown): string {
  const data = (error as { data?: { message?: string } })?.data
  return data?.message || (error as Error)?.message || 'Невідома помилка'
}
