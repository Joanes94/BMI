<script setup>
import { ROLES } from '~/utils/roles'

definePageMeta({
  layout: 'technician',
  middleware: ['auth', 'role'],
  requiredRole: ROLES.TECHNICIEN
})

const { equipments, loading, error, fetchEquipments } = useEquipments()

const statusClass = (status) => {
  if (status === 'ACTIVE') return 'bg-emerald-500/15 text-emerald-300'
  if (status === 'MAINTENANCE') return 'bg-amber-500/15 text-amber-300'
  return 'bg-rose-500/15 text-rose-300'
}

onMounted(async () => {
  await fetchEquipments()
})
</script>

<template>
  <section class="space-y-6">
    <div>
      <h1 class="text-2xl font-semibold">Equipements</h1>
      <p class="text-sm text-slate-400">Consultez les machines disponibles.</p>
    </div>

    <div class="overflow-hidden rounded-2xl border border-slate-800">
      <table class="w-full text-sm">
        <thead class="bg-slate-900/70 text-left text-xs uppercase tracking-[0.25em] text-slate-400">
          <tr>
            <th class="px-4 py-3">Equipement</th>
            <th class="px-4 py-3">Statut</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-slate-800">
          <tr v-if="loading">
            <td class="px-4 py-4 text-slate-400" colspan="2">Chargement...</td>
          </tr>
          <tr v-else-if="error">
            <td class="px-4 py-4 text-rose-300" colspan="2">{{ error }}</td>
          </tr>
          <tr v-else-if="!equipments.length">
            <td class="px-4 py-4 text-slate-400" colspan="2">Aucun equipement.</td>
          </tr>
          <tr v-for="item in equipments" :key="item.id" class="hover:bg-slate-900/40">
            <td class="px-4 py-4">
              <div class="font-medium text-slate-100">{{ item.name }}</div>
              <div class="text-xs text-slate-500">{{ item.id }}</div>
            </td>
            <td class="px-4 py-4">
              <span
                class="rounded-full px-3 py-1 text-xs"
                :class="statusClass(item.status)"
              >
                {{ item.status }}
              </span>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>
</template>
