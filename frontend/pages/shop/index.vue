<script setup>
import { ROLES } from '~/utils/roles'

definePageMeta({
  layout: 'shop',
  middleware: ['auth', 'role'],
  requiredRole: [ROLES.CLIENT, ROLES.ADMIN]
})

const { categories, fetchCategories } = useShopCategories()
const { products, loading, error, fetchProducts, toProxyImageUrl } = useShopProducts()
const { cart, fetchCart, updateCart } = useShopCart()

const selectedCategory = ref('')

const filteredProducts = computed(() => {
  if (!selectedCategory.value) return products.value
  return products.value.filter((p) => p.categoryId === selectedCategory.value)
})

const addToCart = async (product) => {
  const items = [...(cart.value.items || [])]
  const existing = items.find((item) => item.productId === product.id)

  if (existing) {
    existing.quantity += 1
  } else {
    items.push({ productId: product.id, quantity: 1 })
  }

  await updateCart(items)
  await fetchCart()
}

onMounted(async () => {
  await Promise.all([fetchCategories(), fetchProducts(), fetchCart()])
})
</script>

<template>
  <section class="space-y-6">
    <div class="flex flex-wrap items-center justify-between gap-4">
      <div>
        <h1 class="text-2xl font-semibold">Boutique</h1>
        <p class="text-sm text-slate-400">Decouvrez les produits disponibles.</p>
      </div>
      <div class="flex items-center gap-3">
        <select
          v-model="selectedCategory"
          class="rounded-full border border-slate-700 bg-slate-950/70 px-4 py-2 text-sm"
        >
          <option value="">Toutes les categories</option>
          <option v-for="cat in categories" :key="cat.id" :value="cat.id">
            {{ cat.name }}
          </option>
        </select>
        <NuxtLink
          to="/shop/cart"
          class="rounded-full bg-cyan-400 px-4 py-2 text-sm font-semibold text-slate-950"
        >
          Panier ({{ cart.items?.length || 0 }})
        </NuxtLink>
      </div>
    </div>

    <div
      v-if="error"
      class="rounded-2xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-200"
    >
      {{ error }}
    </div>

    <div class="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      <div
        v-for="product in filteredProducts"
        :key="product.id"
        class="rounded-2xl border border-slate-800 bg-slate-900/60 p-5"
      >
        <div class="aspect-video overflow-hidden rounded-xl border border-slate-800 bg-slate-950">
          <img
            v-if="toProxyImageUrl(product.imageUrl)"
            :src="toProxyImageUrl(product.imageUrl)"
            :alt="product.name"
            class="h-full w-full object-cover"
          />
        </div>
        <div class="mt-4 space-y-2">
          <h3 class="text-lg font-semibold">{{ product.name }}</h3>
          <p class="text-sm text-slate-400">{{ product.description || 'Aucune description' }}</p>
          <div class="flex items-center justify-between">
            <span class="text-sm text-slate-300">{{ product.price }} FCFA</span>
            <button
              type="button"
              class="rounded-full border border-slate-700 px-4 py-2 text-xs text-slate-100"
              @click="addToCart(product)"
            >
              Ajouter
            </button>
          </div>
          <NuxtLink :to="`/shop/product/${product.id}`" class="text-xs text-cyan-300">
            Voir details
          </NuxtLink>
        </div>
      </div>
      <div v-if="loading" class="text-sm text-slate-400">Chargement...</div>
    </div>
  </section>
</template>
