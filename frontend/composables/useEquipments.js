export const useEquipments = () => {
  const api = useApi()
  const equipments = ref([])
  const loading = ref(false)
  const error = ref('')

  const fetchEquipments = async () => {
    loading.value = true
    error.value = ''

    try {
      const data = await api.get('/equipments')
      equipments.value = data?.equipments || []
    } catch (err) {
      error.value = err?.data?.message || err?.message || 'Chargement impossible'
    } finally {
      loading.value = false
    }
  }

  const getEquipment = async (id) => {
    return await api.get(`/equipments/${id}`)
  }

  const createEquipment = async (payload) => {
    return await api.post('/equipments', payload)
  }

  const updateEquipment = async (id, payload) => {
    return await api.put(`/equipments/${id}`, payload)
  }

  const removeEquipment = async (id) => {
    return await api.delete(`/equipments/${id}`)
  }

  const uploadImage = async (id, file) => {
    const formData = new FormData()
    formData.append('image', file)
    return await api.post(`/equipments/${id}/image`, formData)
  }

  const toProxyImageUrl = (rawUrl) => {
    if (!rawUrl) return ''
    if (rawUrl.startsWith('data:')) return rawUrl
    if (rawUrl.startsWith('/api/equipment-image/')) return rawUrl
    if (rawUrl.startsWith('http://') || rawUrl.startsWith('https://')) return rawUrl

    let path = rawUrl
    try {
      path = new URL(rawUrl).pathname
    } catch (err) {
      path = rawUrl
    }

    const match = path.match(/\/api\/equipments\/([^/]+)\/image\/([^/?#]+)/)
    if (!match) return ''

    const [, equipmentId, rawImageId] = match
    const imageId = rawImageId.includes('.') ? rawImageId.split('.')[0] : rawImageId
    return `/api/equipment-image/${equipmentId}/${imageId}`
  }

  return {
    equipments,
    loading,
    error,
    fetchEquipments,
    getEquipment,
    createEquipment,
    updateEquipment,
    removeEquipment,
    uploadImage,
    toProxyImageUrl
  }
}
