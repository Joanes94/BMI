export default defineNuxtRouteMiddleware(() => {
  const token = useCookie('bmi_token')

  if (!token.value) {
    return navigateTo('/login')
  }
})
