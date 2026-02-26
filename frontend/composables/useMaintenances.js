export const useMaintenances = () => {
  const api = useApi()
  const maintenances = ref([])
  const loading = ref(false)
  const error = ref('')

  const fetchMaintenances = async (params = {}) => {
    loading.value = true
    error.value = ''

    try {
      const query = new URLSearchParams(params).toString()
      const data = await api.get(`/maintenances${query ? `?${query}` : ''}`)
      maintenances.value = data?.maintenances || []
    } catch (err) {
      error.value = err?.data?.message || err?.message || 'Chargement impossible'
    } finally {
      loading.value = false
    }
  }

  const updateMaintenance = async (id, payload) => {
    return await api.put(`/maintenances/${id}`, payload)
  }

  const createMaintenance = async (payload) => {
    return await api.post('/maintenances', payload)
  }

  return {
    maintenances,
    loading,
    error,
    fetchMaintenances,
    updateMaintenance,
    createMaintenance
  }
}
