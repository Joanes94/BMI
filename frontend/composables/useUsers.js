export const useUsers = () => {
  const api = useApi()
  const users = ref([])
  const loading = ref(false)
  const error = ref('')

  const fetchUsers = async (params = {}) => {
    loading.value = true
    error.value = ''

    try {
      const query = new URLSearchParams(params).toString()
      const data = await api.get(`/admin/users${query ? `?${query}` : ''}`)
      users.value = data?.users || []
    } catch (err) {
      error.value = err?.data?.message || err?.message || 'Chargement impossible'
    } finally {
      loading.value = false
    }
  }

  const changeRole = async (uid, role) => {
    return await api.patch(`/admin/users/${uid}/role`, { role })
  }

  const toggleStatus = async (uid) => {
    return await api.patch(`/admin/users/${uid}/status`)
  }

  const deleteUser = async (uid) => {
    return await api.delete(`/admin/users/${uid}`)
  }

  return {
    users,
    loading,
    error,
    fetchUsers,
    changeRole,
    toggleStatus,
    deleteUser
  }
}
