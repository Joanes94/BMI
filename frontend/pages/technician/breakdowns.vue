<script setup>
import { ROLES } from '~/utils/roles'

definePageMeta({
  layout: 'technician',
  middleware: ['auth', 'role'],
  requiredRole: ROLES.TECHNICIEN
})

const { equipments, fetchEquipments } = useEquipments()
const { breakdowns, loading, error, fetchBreakdowns, createBreakdown, resolveBreakdown } = useBreakdowns()

const form = reactive({
  equipmentId: '',
  severity: 'MEDIUM',
  description: ''
})

const statusClass = (status) =>
  status === 'RESOLVED' ? 'bg-emerald-500/15 text-emerald-300' : 'bg-rose-500/15 text-rose-300'

const severityLabels = {
  LOW: 'Faible',
  MEDIUM: 'Moyenne',
  HIGH: 'Critique'
}

const onSubmit = async () => {
  try {
    await createBreakdown({ ...form })
    form.description = ''
    await fetchBreakdowns({ status: 'OPEN' })
  } catch (err) {
    window.alert(err?.data?.message || err?.message || 'Declaration impossible')
  }
}

const onResolve = async (id) => {
  try {
    await resolveBreakdown(id)
    await fetchBreakdowns({ status: 'OPEN' })
  } catch (err) {
    window.alert(err?.data?.message || err?.message || 'Resolution impossible')
  }
}

onMounted(async () => {
  await Promise.all([fetchEquipments(), fetchBreakdowns({ status: 'OPEN' })])
})
</script>

<template>
  <section class="space-y-6">
    <div>
      <h1 class="text-2xl font-semibold">Declarer une panne</h1>
      <p class="text-sm text-slate-400">Enregistrez une panne pour intervention rapide.</p>
    </div>

    <form class="space-y-5 rounded-3xl border border-slate-800 bg-slate-900/60 p-6" @submit.prevent="onSubmit">
      <div class="space-y-2">
        <label class="block text-xs uppercase tracking-[0.3em] text-slate-400">Equipement</label>
        <select
          v-model="form.equipmentId"
          class="w-full rounded-2xl border border-slate-800 bg-slate-950/70 px-4 py-3 text-sm outline-none"
        >
          <option value="">Selectionner</option>
          <option v-for="item in equipments" :key="item.id" :value="item.id">
            {{ item.name }}
          </option>
        </select>
      </div>

      <div class="space-y-2">
        <label class="block text-xs uppercase tracking-[0.3em] text-slate-400">Severite</label>
        <select
          v-model="form.severity"
          class="w-full rounded-2xl border border-slate-800 bg-slate-950/70 px-4 py-3 text-sm outline-none"
        >
          <option value="HIGH">Critique</option>
          <option value="MEDIUM">Moyenne</option>
          <option value="LOW">Faible</option>
        </select>
      </div>

      <div class="space-y-2">
        <label class="block text-xs uppercase tracking-[0.3em] text-slate-400">Description</label>
        <textarea
          v-model="form.description"
          rows="4"
          placeholder="Decrivez la panne observee..."
          class="w-full rounded-2xl border border-slate-800 bg-slate-950/70 px-4 py-3 text-sm outline-none"
        />
      </div>

      <button
        type="submit"
        class="rounded-2xl bg-cyan-400 px-6 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-300"
      >
        Declarer la panne
      </button>
    </form>

    <div
      v-if="error"
      class="rounded-2xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-200"
    >
      {{ error }}
    </div>

    <div class="rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
      <div class="flex items-center justify-between">
        <h2 class="text-lg font-semibold">Pannes ouvertes</h2>
      </div>

      <div class="mt-4 space-y-3">
        <div v-if="loading" class="text-sm text-slate-400">Chargement...</div>
        <div v-else-if="!breakdowns.length" class="text-sm text-slate-400">Aucune panne ouverte.</div>
        <div
          v-for="breakdown in breakdowns"
          :key="breakdown.id"
          class="flex items-center justify-between rounded-xl border border-slate-800 px-4 py-3 text-sm"
        >
          <div>
            <div class="font-medium text-slate-100">
              {{ equipments.find((item) => item.id === breakdown.equipmentId)?.name || breakdown.equipmentId }}
            </div>
            <div class="text-xs text-slate-400">{{ breakdown.description }}</div>
          </div>
          <div class="flex items-center gap-2">
            <span class="rounded-full px-3 py-1 text-xs" :class="statusClass(breakdown.status)">
              {{ severityLabels[breakdown.severity] || breakdown.severity }}
            </span>
            <button
              type="button"
              class="rounded-lg border border-slate-700 px-3 py-1 text-xs text-slate-200 transition hover:border-slate-500"
              @click="onResolve(breakdown.id)"
            >
              Resoudre
            </button>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
