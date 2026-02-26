export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig()
  const id = getRouterParam(event, 'id')
  const imageId = getRouterParam(event, 'imageId')
  const token = getCookie(event, 'bmi_token')

  if (!id || !imageId) {
    throw createError({ statusCode: 400, statusMessage: 'Parametres invalides' })
  }

  const url = `${config.public.apiBase}/equipments/${id}/image/${imageId}`

  try {
    const response = await $fetch.raw(url, {
      responseType: 'arrayBuffer',
      headers: token ? { Authorization: `Bearer ${token}` } : {}
    })

    const contentType = response.headers.get('content-type') || 'application/octet-stream'
    setHeader(event, 'Content-Type', contentType)
    return response._data
  } catch (err) {
    throw createError({
      statusCode: err?.status || 500,
      statusMessage: 'Image introuvable'
    })
  }
})
