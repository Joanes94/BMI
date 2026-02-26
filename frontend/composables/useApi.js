export const useApi = () => {
  const config = useRuntimeConfig()
  const token = useCookie('bmi_token')
  const apiBase = config.public.apiBase

  const request = async (path, options = {}) => {
    const headers = { ...(options.headers || {}) }

    if (token.value) {
      headers.Authorization = `Bearer ${token.value}`
    }

    return await $fetch(`${apiBase}${path}`, {
      ...options,
      headers
    })
  }

  return {
    get: (path, options) => request(path, { ...options, method: 'GET' }),
    post: (path, body, options) =>
      request(path, { ...options, method: 'POST', body }),
    put: (path, body, options) =>
      request(path, { ...options, method: 'PUT', body }),
    patch: (path, body, options) =>
      request(path, { ...options, method: 'PATCH', body }),
    delete: (path, options) => request(path, { ...options, method: 'DELETE' })
  }
}
