<script setup>
import { Icon } from '@iconify/vue'
import { ROLES } from '~/utils/roles'

definePageMeta({
  layout: 'manager',
  middleware: ['auth', 'role'],
  requiredRole: ROLES.GESTIONNAIRE
})

const { equipments, loading, error, fetchEquipments, removeEquipment } = useEquipments()

const onDelete = async (id) => {
  const confirmed = window.confirm('Supprimer cet equipement ?')
  if (!confirmed) {
    return
  }

  try {
    await removeEquipment(id)
    await fetchEquipments()
  } catch (err) {
    // error is handled in composable for fetch, keep alert for delete
    window.alert(err?.data?.message || err?.message || 'Suppression impossible')
  }
}

onMounted(async () => {
  await fetchEquipments()
})
</script>

<template>
  <section class="space-y-6">
    <div class="flex flex-wrap items-center justify-between gap-4">
      <div>
        <h1 class="text-2xl font-semibold">Dashboard gestionnaire</h1>
        <p class="text-sm text-slate-400">Liste des equipements enregistres.</p>
      </div>
      <NuxtLink
        to="/manager/equipments/new"
        class="inline-flex items-center gap-2 rounded-full bg-cyan-400 px-5 py-2 text-sm font-semibold text-slate-950 transition hover:bg-cyan-300"
      >
        <Icon icon="mdi:plus-circle-outline" class="h-5 w-5" />
        Ajouter equipement
      </NuxtLink>
    </div>

    <div
      v-if="error"
      class="rounded-2xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-200"
    >
      {{ error }}
    </div>

    <EquipmentTable :items="equipments" :loading="loading" @delete="onDelete" />
  </section>
</template>
