<script setup>
import { ROLES } from '~/utils/roles'

definePageMeta({
  layout: 'shop',
  middleware: ['auth', 'role'],
  requiredRole: [ROLES.CLIENT, ROLES.ADMIN]
})

const route = useRoute()
const { products, fetchProducts, loading, error, toProxyImageUrl } = useShopProducts()
const { cart, fetchCart, updateCart } = useShopCart()

const product = computed(() => products.value.find((p) => p.id === route.params.id))

const addToCart = async () => {
  if (!product.value) return

  const items = [...(cart.value.items || [])]
  const existing = items.find((item) => item.productId === product.value.id)

  if (existing) {
    existing.quantity += 1
  } else {
    items.push({ productId: product.value.id, quantity: 1 })
  }

  await updateCart(items)
  await fetchCart()
}

onMounted(async () => {
  await Promise.all([fetchProducts(), fetchCart()])
})
</script>

<template>
  <section class="space-y-6">
    <NuxtLink to="/shop" class="text-sm text-slate-400">Retour</NuxtLink>

    <div
      v-if="error"
      class="rounded-2xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-200"
    >
      {{ error }}
    </div>

    <div v-if="loading" class="text-sm text-slate-400">Chargement...</div>

    <div v-else-if="!product" class="text-sm text-slate-400">Produit introuvable.</div>

    <div v-else class="grid gap-6 md:grid-cols-[1.2fr_0.8fr]">
      <div class="overflow-hidden rounded-2xl border border-slate-800 bg-slate-950">
        <img
          v-if="toProxyImageUrl(product.imageUrl)"
          :src="toProxyImageUrl(product.imageUrl)"
          :alt="product.name"
          class="h-full w-full object-cover"
        />
      </div>
      <div class="space-y-4">
        <h1 class="text-2xl font-semibold">{{ product.name }}</h1>
        <p class="text-sm text-slate-400">{{ product.description || 'Aucune description' }}</p>
        <div class="text-lg font-semibold text-cyan-300">{{ product.price }} FCFA</div>
        <button
          type="button"
          class="rounded-full bg-cyan-400 px-5 py-2 text-sm font-semibold text-slate-950"
          @click="addToCart"
        >
          Ajouter au panier
        </button>
      </div>
    </div>
  </section>
</template>
