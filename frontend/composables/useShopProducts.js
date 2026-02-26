export const useShopProducts = () => {
  const api = useApi()
  const products = ref([])
  const loading = ref(false)
  const error = ref('')

  const fetchProducts = async (params = {}) => {
    loading.value = true
    error.value = ''

    try {
      const query = new URLSearchParams(params).toString()
      const data = await api.get(`/ecommerce/products${query ? `?${query}` : ''}`)
      products.value = data?.products || []
    } catch (err) {
      error.value = err?.data?.message || err?.message || 'Chargement impossible'
    } finally {
      loading.value = false
    }
  }

  const createProduct = async (payload) => {
    return await api.post('/ecommerce/products', payload)
  }

  const updateProduct = async (id, payload) => {
    return await api.put(`/ecommerce/products/${id}`, payload)
  }

  const deleteProduct = async (id) => {
    return await api.delete(`/ecommerce/products/${id}`)
  }

  const uploadImage = async (id, file) => {
    const formData = new FormData()
    formData.append('image', file)
    return await api.post(`/ecommerce/products/${id}/image`, formData)
  }

  const toProxyImageUrl = (rawUrl) => {
    if (!rawUrl) return ''
    if (rawUrl.startsWith('data:')) return rawUrl
    if (rawUrl.startsWith('/api/shop-product-image/')) return rawUrl
    if (rawUrl.startsWith('http://') || rawUrl.startsWith('https://')) return rawUrl

    let path = rawUrl
    try {
      path = new URL(rawUrl).pathname
    } catch (err) {
      path = rawUrl
    }

    const match = path.match(/\/api\/ecommerce\/products\/([^/]+)\/image\/([^/?#]+)/)
    if (!match) return ''

    const [, productId, rawImageId] = match
    const imageId = rawImageId.includes('.') ? rawImageId.split('.')[0] : rawImageId
    return `/api/shop-product-image/${productId}/${imageId}`
  }

  return {
    products,
    loading,
    error,
    fetchProducts,
    createProduct,
    updateProduct,
    deleteProduct,
    uploadImage,
    toProxyImageUrl
  }
}
