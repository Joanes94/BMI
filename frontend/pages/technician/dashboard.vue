<script setup>
import { Icon } from '@iconify/vue'
import { ROLES } from '~/utils/roles'

definePageMeta({
  layout: 'technician',
  middleware: ['auth', 'role'],
  requiredRole: ROLES.TECHNICIEN
})

const uid = useCookie('bmi_uid')
const { maintenances, fetchMaintenances } = useMaintenances()
const { breakdowns, fetchBreakdowns } = useBreakdowns()
const { equipments, fetchEquipments } = useEquipments()

const statusLabels = {
  PENDING: 'En attente',
  DONE: 'Terminee'
}

const severityLabels = {
  LOW: 'Faible',
  MEDIUM: 'Moyenne',
  HIGH: 'Critique'
}

const formatDate = (value) => {
  if (!value) return 'N/A'
  const date = value?.seconds ? new Date(value.seconds * 1000) : new Date(value)
  if (Number.isNaN(date.getTime())) return 'N/A'
  return date.toLocaleDateString('fr-FR', { day: '2-digit', month: 'short' })
}

const equipmentMap = computed(() =>
  new Map((equipments.value || []).map((item) => [item.id, item.name]))
)

const pendingMaintenances = computed(() =>
  maintenances.value.filter((m) => m.status !== 'DONE')
)

const recentInterventions = computed(() =>
  maintenances.value.filter((m) => m.status === 'DONE').slice(0, 3)
)

const openBreakdowns = computed(() => breakdowns.value.filter((b) => b.status === 'OPEN'))

const cards = computed(() => [
  {
    title: 'Maintenances assignees',
    value: `${pendingMaintenances.value.length}`,
    icon: 'mdi:clipboard-text-outline'
  },
  {
    title: 'Pannes ouvertes',
    value: `${openBreakdowns.value.length}`,
    icon: 'mdi:alert-octagon-outline'
  },
  {
    title: 'Interventions recentes',
    value: `${recentInterventions.value.length}`,
    icon: 'mdi:history'
  }
])

onMounted(async () => {
  await Promise.all([
    fetchEquipments(),
    fetchMaintenances({ technicianId: uid.value || '' }),
    fetchBreakdowns({ status: 'OPEN' })
  ])
})
</script>

<template>
  <section class="space-y-8">
    <div>
      <h1 class="text-2xl font-semibold">Dashboard technicien</h1>
      <p class="text-sm text-slate-400">Vos interventions et priorites du jour.</p>
    </div>

    <div class="grid gap-4 md:grid-cols-3">
      <div
        v-for="card in cards"
        :key="card.title"
        class="rounded-2xl border border-slate-800 bg-slate-900/60 p-5"
      >
        <div class="flex items-center justify-between">
          <span class="text-xs uppercase tracking-[0.3em] text-slate-400">{{ card.title }}</span>
          <Icon :icon="card.icon" class="h-5 w-5 text-cyan-300" />
        </div>
        <div class="mt-4 text-3xl font-semibold">{{ card.value }}</div>
      </div>
    </div>

    <div class="grid gap-6 lg:grid-cols-2">
      <div class="rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
        <div class="flex items-center justify-between">
          <h2 class="text-lg font-semibold">Maintenances assignees</h2>
          <NuxtLink to="/technician/maintenances" class="text-sm text-cyan-300">Voir tout</NuxtLink>
        </div>
        <div class="mt-4 space-y-3">
          <div
            v-for="maintenance in pendingMaintenances.slice(0, 3)"
            :key="maintenance.id"
            class="flex items-center justify-between rounded-xl border border-slate-800 px-4 py-3 text-sm"
          >
            <div>
              <div class="font-medium text-slate-100">
                {{ equipmentMap.get(maintenance.equipmentId) || maintenance.equipmentId }}
              </div>
              <div class="text-xs text-slate-400">{{ formatDate(maintenance.date) }}</div>
            </div>
            <span class="rounded-full bg-amber-500/15 px-3 py-1 text-xs text-amber-300">
              {{ statusLabels[maintenance.status] || maintenance.status || 'En attente' }}
            </span>
          </div>
          <div v-if="!pendingMaintenances.length" class="text-sm text-slate-400">
            Aucune maintenance en attente.
          </div>
        </div>
      </div>

      <div class="rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
        <div class="flex items-center justify-between">
          <h2 class="text-lg font-semibold">Pannes ouvertes</h2>
          <NuxtLink to="/technician/breakdowns" class="text-sm text-cyan-300">Declarer</NuxtLink>
        </div>
        <div class="mt-4 space-y-3">
          <div
            v-for="breakdown in openBreakdowns.slice(0, 3)"
            :key="breakdown.id"
            class="flex items-center justify-between rounded-xl border border-slate-800 px-4 py-3 text-sm"
          >
            <div>
              <div class="font-medium text-slate-100">
                {{ equipmentMap.get(breakdown.equipmentId) || breakdown.equipmentId }}
              </div>
              <div class="text-xs text-slate-400">Ouvert: {{ formatDate(breakdown.reportedAt) }}</div>
            </div>
            <span class="rounded-full bg-rose-500/15 px-3 py-1 text-xs text-rose-300">
              {{ severityLabels[breakdown.severity] || breakdown.severity }}
            </span>
          </div>
          <div v-if="!openBreakdowns.length" class="text-sm text-slate-400">
            Aucune panne ouverte.
          </div>
        </div>
      </div>
    </div>

    <div class="rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
      <div class="flex items-center justify-between">
        <h2 class="text-lg font-semibold">Mes interventions recentes</h2>
        <button type="button" class="text-sm text-slate-400">Rapport</button>
      </div>
      <div class="mt-4 space-y-3">
        <div
          v-for="intervention in recentInterventions"
          :key="intervention.id"
          class="flex items-center justify-between rounded-xl border border-slate-800 px-4 py-3 text-sm"
        >
          <div>
            <div class="font-medium text-slate-100">
              {{ equipmentMap.get(intervention.equipmentId) || intervention.equipmentId }}
            </div>
            <div class="text-xs text-slate-400">{{ formatDate(intervention.date) }}</div>
          </div>
          <span class="text-xs text-slate-400">{{ intervention.report || 'Rapport ajoute' }}</span>
        </div>
        <div v-if="!recentInterventions.length" class="text-sm text-slate-400">
          Aucune intervention recente.
        </div>
      </div>
    </div>
  </section>
</template>
