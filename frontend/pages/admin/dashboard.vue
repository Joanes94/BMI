<script setup>
import { ROLES } from '~/utils/roles'
import AdminAvailabilityChart from '~/components/AdminAvailabilityChart.vue'

definePageMeta({
  layout: 'admin',
  middleware: ['auth', 'role'],
  requiredRole: ROLES.ADMIN
})

const { equipments, fetchEquipments } = useEquipments()
const { users, fetchUsers } = useUsers()
const { maintenances, fetchMaintenances } = useMaintenances()
const { breakdowns, fetchBreakdowns } = useBreakdowns()

const equipmentCounts = computed(() => {
  const total = equipments.value.length
  const active = equipments.value.filter((e) => e.status === 'ACTIVE').length
  const maintenance = equipments.value.filter((e) => e.status === 'MAINTENANCE').length
  const breakdown = equipments.value.filter((e) => e.status === 'BREAKDOWN').length
  return { total, active, maintenance, breakdown }
})

const techniciansCount = computed(() => users.value.filter((user) => user.role === 'TECHNICIEN').length)

const stats = computed(() => [
  { label: 'Total machines', value: equipmentCounts.value.total },
  { label: 'Machines actives', value: equipmentCounts.value.active },
  { label: 'Machines en panne', value: equipmentCounts.value.breakdown },
  { label: 'Machines en maintenance', value: equipmentCounts.value.maintenance },
  { label: 'Techniciens', value: techniciansCount.value },
  { label: 'Utilisateurs globaux', value: users.value.length }
])

const criticalBreakdowns = computed(() =>
  breakdowns.value.filter((b) => b.status === 'OPEN').slice(0, 4)
)

onMounted(async () => {
  await Promise.all([
    fetchEquipments(),
    fetchUsers(),
    fetchMaintenances(),
    fetchBreakdowns()
  ])
})
</script>

<template>
  <section class="space-y-8">
    <div>
      <h1 class="text-2xl font-semibold">Dashboard Admin</h1>
      <p class="text-sm text-slate-400">Vue globale des performances et de la disponibilite.</p>
    </div>

    <div class="grid gap-4 md:grid-cols-3 xl:grid-cols-6">
      <div
        v-for="stat in stats"
        :key="stat.label"
        class="rounded-2xl border border-slate-800 bg-slate-900/60 p-4"
      >
        <div class="text-xs uppercase tracking-[0.25em] text-slate-400">{{ stat.label }}</div>
        <div class="mt-3 text-2xl font-semibold">{{ stat.value }}</div>
      </div>
    </div>

    <div class="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
      <div class="rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
        <div class="flex items-center justify-between">
          <h2 class="text-lg font-semibold">Disponibilite des machines</h2>
        </div>
        <AdminAvailabilityChart :counts="equipmentCounts" />
      </div>
      <div class="rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
        <div class="flex items-center justify-between">
          <h2 class="text-lg font-semibold">Alertes critiques</h2>
          <NuxtLink to="/admin/breakdowns" class="text-sm text-cyan-300">Voir tout</NuxtLink>
        </div>
        <div class="mt-4 space-y-3">
          <div
            v-for="alert in criticalBreakdowns"
            :key="alert.id"
            class="rounded-xl border border-slate-800 px-4 py-3 text-sm"
          >
            <div class="font-medium text-slate-100">{{ alert.equipmentId }}</div>
            <div class="text-xs text-slate-400">{{ alert.description }}</div>
          </div>
          <div v-if="!criticalBreakdowns.length" class="text-sm text-slate-400">
            Aucune panne ouverte.
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
