export const useShopOrders = () => {
  const api = useApi()
  const orders = ref([])
  const loading = ref(false)
  const error = ref('')

  const fetchOrders = async (params = {}) => {
    loading.value = true
    error.value = ''

    try {
      const query = new URLSearchParams(params).toString()
      const data = await api.get(`/ecommerce/orders${query ? `?${query}` : ''}`)
      orders.value = data?.orders || []
    } catch (err) {
      error.value = err?.data?.message || err?.message || 'Chargement impossible'
    } finally {
      loading.value = false
    }
  }

  const createOrder = async (payload) => {
    return await api.post('/ecommerce/orders', payload)
  }

  const getOrderById = async (id) => {
    return await api.get(`/ecommerce/orders/${id}`)
  }

  const payOrder = async (id, payload) => {
    return await api.put(`/ecommerce/orders/${id}/pay`, payload)
  }

  return {
    orders,
    loading,
    error,
    fetchOrders,
    createOrder,
    getOrderById,
    payOrder
  }
}
