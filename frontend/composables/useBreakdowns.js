export const useBreakdowns = () => {
  const api = useApi()
  const breakdowns = ref([])
  const loading = ref(false)
  const error = ref('')

  const fetchBreakdowns = async (params = {}) => {
    loading.value = true
    error.value = ''

    try {
      const query = new URLSearchParams(params).toString()
      const data = await api.get(`/breakdowns${query ? `?${query}` : ''}`)
      breakdowns.value = data?.breakdowns || []
    } catch (err) {
      error.value = err?.data?.message || err?.message || 'Chargement impossible'
    } finally {
      loading.value = false
    }
  }

  const createBreakdown = async (payload) => {
    return await api.post('/breakdowns', payload)
  }

  const resolveBreakdown = async (id) => {
    return await api.put(`/breakdowns/${id}/resolve`)
  }

  return {
    breakdowns,
    loading,
    error,
    fetchBreakdowns,
    createBreakdown,
    resolveBreakdown
  }
}
