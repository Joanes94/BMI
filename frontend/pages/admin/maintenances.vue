<script setup>
import { ROLES } from '~/utils/roles'

definePageMeta({
  layout: 'admin',
  middleware: ['auth', 'role'],
  requiredRole: ROLES.ADMIN
})

const { maintenances, loading, error, fetchMaintenances } = useMaintenances()
const { equipments, fetchEquipments } = useEquipments()

const equipmentMap = computed(() =>
  new Map((equipments.value || []).map((item) => [item.id, item.name]))
)

const formatDateTime = (value) => {
  if (!value) return 'N/A'
  const date = value?.seconds ? new Date(value.seconds * 1000) : new Date(value)
  if (Number.isNaN(date.getTime())) return 'N/A'
  return date.toLocaleString('fr-FR', { dateStyle: 'medium', timeStyle: 'short' })
}

onMounted(async () => {
  await Promise.all([fetchEquipments(), fetchMaintenances()])
})
</script>

<template>
  <section class="space-y-6">
    <div>
      <h1 class="text-2xl font-semibold">Maintenances</h1>
      <p class="text-sm text-slate-400">Toutes les maintenances enregistrees.</p>
    </div>

    <div
      v-if="error"
      class="rounded-2xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-200"
    >
      {{ error }}
    </div>

    <div class="overflow-hidden rounded-2xl border border-slate-800">
      <table class="w-full text-sm">
        <thead class="bg-slate-900/70 text-left text-xs uppercase tracking-[0.25em] text-slate-400">
          <tr>
            <th class="px-4 py-3">Equipement</th>
            <th class="px-4 py-3">Type</th>
            <th class="px-4 py-3">Technicien</th>
            <th class="px-4 py-3">Date</th>
            <th class="px-4 py-3">Statut</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-slate-800">
          <tr v-if="loading">
            <td class="px-4 py-4 text-slate-400" colspan="5">Chargement...</td>
          </tr>
          <tr v-else-if="!maintenances.length">
            <td class="px-4 py-4 text-slate-400" colspan="5">Aucune maintenance.</td>
          </tr>
          <tr v-for="maintenance in maintenances" :key="maintenance.id" class="hover:bg-slate-900/40">
            <td class="px-4 py-4">
              <div class="font-medium text-slate-100">
                {{ equipmentMap.get(maintenance.equipmentId) || maintenance.equipmentId }}
              </div>
              <div class="text-xs text-slate-500">{{ maintenance.id }}</div>
            </td>
            <td class="px-4 py-4 text-slate-300">{{ maintenance.type }}</td>
            <td class="px-4 py-4 text-slate-300">{{ maintenance.technicianId }}</td>
            <td class="px-4 py-4 text-slate-300">{{ formatDateTime(maintenance.date) }}</td>
            <td class="px-4 py-4">
              <span class="rounded-full bg-slate-800 px-3 py-1 text-xs text-slate-200">
                {{ maintenance.status || 'PENDING' }}
              </span>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>
</template>
