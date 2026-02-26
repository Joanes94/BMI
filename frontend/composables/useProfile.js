export const useProfile = () => {
  const api = useApi()
  const profile = ref(null)
  const loading = ref(false)
  const error = ref('')

  const fetchProfile = async () => {
    loading.value = true
    error.value = ''

    try {
      const data = await api.get('/users/profile')
      profile.value = data?.profile || null
    } catch (err) {
      error.value = err?.data?.message || err?.message || 'Chargement impossible'
    } finally {
      loading.value = false
    }
  }

  const updateProfile = async (payload) => {
    return await api.put('/users/profile', payload)
  }

  const deleteAccount = async () => {
    return await api.delete('/users/profile')
  }

  return {
    profile,
    loading,
    error,
    fetchProfile,
    updateProfile,
    deleteAccount
  }
}
