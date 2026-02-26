<script setup>
import { ROLES } from '~/utils/roles'

definePageMeta({
  layout: 'admin',
  middleware: ['auth', 'role'],
  requiredRole: ROLES.ADMIN
})

const { breakdowns, loading, error, fetchBreakdowns } = useBreakdowns()
const { equipments, fetchEquipments } = useEquipments()

const equipmentMap = computed(() =>
  new Map((equipments.value || []).map((item) => [item.id, item.name]))
)

const severityLabel = (value) => {
  if (value === 'HIGH') return 'Critique'
  if (value === 'MEDIUM') return 'Moyenne'
  return 'Faible'
}

onMounted(async () => {
  await Promise.all([fetchEquipments(), fetchBreakdowns()])
})
</script>

<template>
  <section class="space-y-6">
    <div>
      <h1 class="text-2xl font-semibold">Pannes</h1>
      <p class="text-sm text-slate-400">Toutes les pannes enregistrees.</p>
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
            <th class="px-4 py-3">Gravite</th>
            <th class="px-4 py-3">Statut</th>
            <th class="px-4 py-3">Reporter</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-slate-800">
          <tr v-if="loading">
            <td class="px-4 py-4 text-slate-400" colspan="4">Chargement...</td>
          </tr>
          <tr v-else-if="!breakdowns.length">
            <td class="px-4 py-4 text-slate-400" colspan="4">Aucune panne.</td>
          </tr>
          <tr v-for="breakdown in breakdowns" :key="breakdown.id" class="hover:bg-slate-900/40">
            <td class="px-4 py-4">
              <div class="font-medium text-slate-100">
                {{ equipmentMap.get(breakdown.equipmentId) || breakdown.equipmentId }}
              </div>
              <div class="text-xs text-slate-500">{{ breakdown.id }}</div>
            </td>
            <td class="px-4 py-4 text-slate-300">{{ severityLabel(breakdown.severity) }}</td>
            <td class="px-4 py-4">
              <span
                class="rounded-full px-3 py-1 text-xs"
                :class="breakdown.status === 'RESOLVED'
                  ? 'bg-emerald-500/15 text-emerald-300'
                  : 'bg-rose-500/15 text-rose-300'"
              >
                {{ breakdown.status }}
              </span>
            </td>
            <td class="px-4 py-4 text-slate-300">{{ breakdown.reportedBy }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>
</template>
