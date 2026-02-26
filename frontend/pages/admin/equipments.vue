<script setup>
import { ROLES } from '~/utils/roles'

definePageMeta({
  layout: 'admin',
  middleware: ['auth', 'role'],
  requiredRole: ROLES.ADMIN
})

const { equipments, loading, error, fetchEquipments, removeEquipment } = useEquipments()

const onDelete = async (id) => {
  const confirmed = window.confirm('Supprimer cet equipement ?')
  if (!confirmed) return

  try {
    await removeEquipment(id)
    await fetchEquipments()
  } catch (err) {
    window.alert(err?.data?.message || err?.message || 'Suppression impossible')
  }
}

onMounted(async () => {
  await fetchEquipments()
})
</script>

<template>
  <section class="space-y-6">
    <div>
      <h1 class="text-2xl font-semibold">Equipements</h1>
      <p class="text-sm text-slate-400">Catalogue global des machines.</p>
    </div>

    <div
      v-if="error"
      class="rounded-2xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-200"
    >
      {{ error }}
    </div>

    <EquipmentTable
      :items="equipments"
      :loading="loading"
      :show-edit="false"
      @delete="onDelete"
    />
  </section>
</template>
