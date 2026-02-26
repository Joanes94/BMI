<script setup>
import { ROLES } from '~/utils/roles'

definePageMeta({
  layout: 'shop',
  middleware: ['auth', 'role'],
  requiredRole: [ROLES.CLIENT, ROLES.ADMIN]
})

const { orders, loading, error, fetchOrders } = useShopOrders()

const formatDate = (value) => {
  if (!value) return 'N/A'
  const date = value?.seconds ? new Date(value.seconds * 1000) : new Date(value)
  if (Number.isNaN(date.getTime())) return 'N/A'
  return date.toLocaleDateString('fr-FR', { day: '2-digit', month: 'short' })
}

onMounted(async () => {
  await fetchOrders()
})
</script>

<template>
  <section class="space-y-6">
    <div>
      <h1 class="text-2xl font-semibold">Commandes</h1>
      <p class="text-sm text-slate-400">Historique de vos commandes.</p>
    </div>

    <div
      v-if="error"
      class="rounded-2xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-200"
    >
      {{ error }}
    </div>

    <div v-if="loading" class="text-sm text-slate-400">Chargement...</div>

    <div v-else class="space-y-4">
      <div v-if="!orders.length" class="text-sm text-slate-400">Aucune commande.</div>
      <div v-for="order in orders" :key="order.id" class="rounded-2xl border border-slate-800 bg-slate-900/60 p-4">
        <div class="flex items-center justify-between">
          <div>
            <div class="text-sm text-slate-400">{{ formatDate(order.createdAt) }}</div>
            <div class="text-lg font-semibold">{{ order.total }} FCFA</div>
          </div>
          <span class="rounded-full bg-slate-800 px-3 py-1 text-xs text-slate-200">
            {{ order.status || 'PENDING' }}
          </span>
        </div>
        <div class="mt-3 text-xs text-slate-400">Adresse: {{ order.shippingAddress }}</div>
        <div v-if="order.paymentMethod" class="mt-2 text-xs text-slate-400">
          Paiement: {{ order.paymentMethod }}
        </div>
      </div>
    </div>
  </section>
</template>
