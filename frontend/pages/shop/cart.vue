<script setup>
import { ROLES } from '~/utils/roles'

definePageMeta({
  layout: 'shop',
  middleware: ['auth', 'role'],
  requiredRole: [ROLES.CLIENT, ROLES.ADMIN]
})

const { cart, loading, error, fetchCart, updateCart, clearCart } = useShopCart()
const { products, fetchProducts } = useShopProducts()
const { createOrder } = useShopOrders()

const shippingAddress = ref('')
const ordering = ref(false)

const productMap = computed(() =>
  new Map(products.value.map((product) => [product.id, product]))
)

const cartItems = computed(() =>
  (cart.value.items || []).map((item) => ({
    ...item,
    product: productMap.value.get(item.productId)
  }))
)

const total = computed(() =>
  cartItems.value.reduce((sum, item) => {
    const price = item.product?.price || 0
    return sum + price * item.quantity
  }, 0)
)

const updateQuantity = (productId, delta) => {
  const items = [...(cart.value.items || [])]
  const target = items.find((item) => item.productId === productId)
  if (!target) return

  target.quantity = Math.max(1, target.quantity + delta)
  cart.value.items = items
}

const persistCart = async () => {
  await updateCart(cart.value.items || [])
  await fetchCart()
}

const removeItem = async (productId) => {
  const items = (cart.value.items || []).filter((item) => item.productId !== productId)
  await updateCart(items)
  await fetchCart()
}

const onCheckout = async () => {
  if (!shippingAddress.value) {
    window.alert('Adresse requise')
    return
  }

  ordering.value = true
  try {
    const created = await createOrder({
      items: cart.value.items || [],
      total: total.value,
      shippingAddress: shippingAddress.value
    })
    const orderId = created?.id
    if (orderId) {
      await navigateTo(`/shop/checkout/${orderId}`)
      return
    }
    window.alert('Commande enregistree')
  } catch (err) {
    window.alert(err?.data?.message || err?.message || 'Commande impossible')
  } finally {
    ordering.value = false
  }
}

onMounted(async () => {
  await Promise.all([fetchCart(), fetchProducts()])
})
</script>

<template>
  <section class="space-y-6">
    <div>
      <h1 class="text-2xl font-semibold">Panier</h1>
      <p class="text-sm text-slate-400">Gerez vos produits avant commande.</p>
    </div>

    <div
      v-if="error"
      class="rounded-2xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-200"
    >
      {{ error }}
    </div>

    <div v-if="loading" class="text-sm text-slate-400">Chargement...</div>

    <div v-else class="space-y-4">
      <div v-if="!cartItems.length" class="text-sm text-slate-400">Votre panier est vide.</div>
      <div v-for="item in cartItems" :key="item.productId" class="rounded-2xl border border-slate-800 bg-slate-900/60 p-4">
        <div class="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div class="font-medium text-slate-100">{{ item.product?.name || item.productId }}</div>
            <div class="text-xs text-slate-400">{{ item.product?.price || 0 }} FCFA</div>
          </div>
          <div class="flex items-center gap-3">
            <button
              type="button"
              class="rounded-full border border-slate-700 px-3 py-1 text-sm"
              @click="updateQuantity(item.productId, -1)"
            >
              -
            </button>
            <span class="text-sm">{{ item.quantity }}</span>
            <button
              type="button"
              class="rounded-full border border-slate-700 px-3 py-1 text-sm"
              @click="updateQuantity(item.productId, 1)"
            >
              +
            </button>
            <button
              type="button"
              class="rounded-full border border-rose-500/60 px-3 py-1 text-xs text-rose-200"
              @click="removeItem(item.productId)"
            >
              Supprimer
            </button>
          </div>
        </div>
      </div>

      <div class="rounded-2xl border border-slate-800 bg-slate-900/60 p-4">
        <div class="flex items-center justify-between">
          <div class="text-sm text-slate-400">Total</div>
          <div class="text-lg font-semibold">{{ total }} FCFA</div>
        </div>
        <div class="mt-4 space-y-3">
          <input
            v-model="shippingAddress"
            type="text"
            placeholder="Adresse de livraison"
            class="w-full rounded-2xl border border-slate-800 bg-slate-950/70 px-4 py-3 text-sm outline-none"
          />
          <div class="flex flex-wrap items-center gap-3">
            <button
              type="button"
              class="rounded-full border border-slate-700 px-4 py-2 text-sm"
              @click="persistCart"
            >
              Mettre a jour
            </button>
            <button
              type="button"
              class="rounded-full bg-cyan-400 px-4 py-2 text-sm font-semibold text-slate-950 disabled:opacity-70"
              :disabled="ordering"
              @click="onCheckout"
            >
              {{ ordering ? 'Commande...' : 'Commander' }}
            </button>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
