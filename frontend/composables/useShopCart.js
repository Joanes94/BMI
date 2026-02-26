export const useShopCart = () => {
  const api = useApi()
  const cart = ref({ items: [] })
  const loading = ref(false)
  const error = ref('')

  const fetchCart = async () => {
    loading.value = true
    error.value = ''

    try {
      const data = await api.get('/ecommerce/cart')
      cart.value = data?.cart || { items: [] }
    } catch (err) {
      error.value = err?.data?.message || err?.message || 'Chargement impossible'
    } finally {
      loading.value = false
    }
  }

  const updateCart = async (items) => {
    return await api.put('/ecommerce/cart', { items })
  }

  const clearCart = async () => {
    return await api.delete('/ecommerce/cart')
  }

  return {
    cart,
    loading,
    error,
    fetchCart,
    updateCart,
    clearCart
  }
}
