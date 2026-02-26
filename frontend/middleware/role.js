export default defineNuxtRouteMiddleware((to) => {
  const role = useCookie('bmi_role')
  const required = to.meta.requiredRole

  if (!required) {
    return
  }

  const allowed = Array.isArray(required) ? required : [required]

  if (!role.value || !allowed.includes(role.value)) {
    return navigateTo('/unauthorized')
  }
})
