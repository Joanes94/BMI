<script setup>
import { ROLES } from '~/utils/roles'

definePageMeta({
  layout: 'shop',
  middleware: ['auth', 'role'],
  requiredRole: [ROLES.CLIENT, ROLES.ADMIN]
})

const route = useRoute()
const { getOrderById, payOrder } = useShopOrders()
const { clearCart, fetchCart } = useShopCart()

const order = ref(null)
const loading = ref(true)
const error = ref('')
const paying = ref(false)

const paymentMethod = ref('MOBILE_MONEY')

const methods = [
  { value: 'MOBILE_MONEY', label: 'Mobile Money' },
  { value: 'CARD', label: 'Carte bancaire' },
  { value: 'TRANSFER', label: 'Virement' },
  { value: 'CASH', label: 'Especes' }
]

const fetchOrder = async () => {
  loading.value = true
  error.value = ''

  try {
    const data = await getOrderById(route.params.id)
    order.value = data?.order || null
  } catch (err) {
    error.value = err?.data?.message || err?.message || 'Chargement impossible'
  } finally {
    loading.value = false
  }
}

const onPay = async () => {
  if (!order.value) return

  paying.value = true
  try {
    await payOrder(route.params.id, { paymentMethod: paymentMethod.value })
    await clearCart()
    await fetchCart()
    await navigateTo('/shop/orders')
  } catch (err) {
    window.alert(err?.data?.message || err?.message || 'Paiement impossible')
  } finally {
    paying.value = false
  }
}

onMounted(fetchOrder)
</script>

<template>
  <section class="space-y-6">
    <div>
      <h1 class="text-2xl font-semibold">Paiement</h1>
      <p class="text-sm text-slate-400">Choisissez une methode de paiement.</p>
    </div>

    <div
      v-if="error"
      class="rounded-2xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-200"
    >
      {{ error }}
    </div>

    <div v-if="loading" class="text-sm text-slate-400">Chargement...</div>

    <div v-else-if="!order" class="text-sm text-slate-400">Commande introuvable.</div>

    <div v-else class="space-y-6 rounded-3xl border border-slate-800 bg-slate-900/60 p-6">
      <div class="flex items-center justify-between">
        <div>
          <div class="text-xs uppercase tracking-[0.3em] text-slate-400">Montant</div>
          <div class="text-2xl font-semibold">{{ order.total }} FCFA</div>
        </div>
        <span class="rounded-full bg-slate-800 px-3 py-1 text-xs text-slate-200">
          {{ order.status || 'PENDING' }}
        </span>
      </div>

      <div class="space-y-3">
        <label class="block text-xs uppercase tracking-[0.3em] text-slate-400">Methode</label>
        <div class="grid gap-3 md:grid-cols-2">
          <label
            v-for="method in methods"
            :key="method.value"
            class="flex items-center gap-3 rounded-2xl border border-slate-800 px-4 py-3 text-sm"
          >
            <input v-model="paymentMethod" type="radio" :value="method.value" />
            <span>{{ method.label }}</span>
          </label>
        </div>
      </div>

      <button
        type="button"
        class="rounded-full bg-cyan-400 px-6 py-3 text-sm font-semibold text-slate-950 disabled:opacity-70"
        :disabled="paying"
        @click="onPay"
      >
        {{ paying ? 'Paiement...' : 'Payer maintenant' }}
      </button>
    </div>
  </section>
</template>
