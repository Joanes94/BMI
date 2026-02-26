export const useShopCategories = () => {
  const api = useApi()
  const categories = ref([])
  const loading = ref(false)
  const error = ref('')

  const fetchCategories = async () => {
    loading.value = true
    error.value = ''

    try {
      const data = await api.get('/ecommerce/categories')
      categories.value = data?.categories || []
    } catch (err) {
      error.value = err?.data?.message || err?.message || 'Chargement impossible'
    } finally {
      loading.value = false
    }
  }

  const createCategory = async (payload) => {
    return await api.post('/ecommerce/categories', payload)
  }

  const updateCategory = async (id, payload) => {
    return await api.put(`/ecommerce/categories/${id}`, payload)
  }

  const deleteCategory = async (id) => {
    return await api.delete(`/ecommerce/categories/${id}`)
  }

  return {
    categories,
    loading,
    error,
    fetchCategories,
    createCategory,
    updateCategory,
    deleteCategory
  }
}
