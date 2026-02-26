<script setup>
import { ROLES } from '~/utils/roles'

definePageMeta({
  layout: 'technician',
  middleware: ['auth', 'role'],
  requiredRole: ROLES.TECHNICIEN
})

const uid = useCookie('bmi_uid')
const { maintenances, loading, error, fetchMaintenances, updateMaintenance } = useMaintenances()
const { equipments, fetchEquipments } = useEquipments()

const equipmentMap = computed(() =>
  new Map((equipments.value || []).map((item) => [item.id, item.name]))
)

const statusClass = (status) => {
  if (status === 'DONE') return 'bg-emerald-500/15 text-emerald-300'
  return 'bg-amber-500/15 text-amber-300'
}

const formatDateTime = (value) => {
  if (!value) return 'N/A'
  const date = value?.seconds ? new Date(value.seconds * 1000) : new Date(value)
  if (Number.isNaN(date.getTime())) return 'N/A'
  return date.toLocaleString('fr-FR', { dateStyle: 'medium', timeStyle: 'short' })
}

const onComplete = async (maintenanceId) => {
  const report = window.prompt('Ajouter un rapport d\'intervention')
  if (report === null) return

  try {
    await updateMaintenance(maintenanceId, { status: 'DONE', report })
    await fetchMaintenances({ technicianId: uid.value || '' })
  } catch (err) {
    window.alert(err?.data?.message || err?.message || 'Mise a jour impossible')
  }
}

onMounted(async () => {
  await Promise.all([
    fetchEquipments(),
    fetchMaintenances({ technicianId: uid.value || '' })
  ])
})
</script>

<template>
  <section class="space-y-6">
    <div>
      <h1 class="text-2xl font-semibold">Mes maintenances</h1>
      <p class="text-sm text-slate-400">Maintenances assignees et actions rapides.</p>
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
            <th class="px-4 py-3">Horaire</th>
            <th class="px-4 py-3">Statut</th>
            <th class="px-4 py-3">Action</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-slate-800">
          <tr v-if="loading">
            <td class="px-4 py-4 text-slate-400" colspan="4">Chargement...</td>
          </tr>
          <tr v-else-if="!maintenances.length">
            <td class="px-4 py-4 text-slate-400" colspan="4">Aucune maintenance.</td>
          </tr>
          <tr v-for="maintenance in maintenances" :key="maintenance.id" class="hover:bg-slate-900/40">
            <td class="px-4 py-4">
              <div class="font-medium text-slate-100">
                {{ equipmentMap.get(maintenance.equipmentId) || maintenance.equipmentId }}
              </div>
              <div class="text-xs text-slate-500">{{ maintenance.id }}</div>
            </td>
            <td class="px-4 py-4 text-slate-300">{{ formatDateTime(maintenance.date) }}</td>
            <td class="px-4 py-4">
              <span class="rounded-full px-3 py-1 text-xs" :class="statusClass(maintenance.status)">
                {{ maintenance.status || 'PENDING' }}
              </span>
            </td>
            <td class="px-4 py-4">
              <button
                type="button"
                class="rounded-lg border border-slate-700 px-3 py-1 text-xs text-slate-200 transition hover:border-slate-500 disabled:cursor-not-allowed disabled:opacity-60"
                :disabled="maintenance.status === 'DONE'"
                @click="onComplete(maintenance.id)"
              >
                Marquer terminee
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>
</template>
