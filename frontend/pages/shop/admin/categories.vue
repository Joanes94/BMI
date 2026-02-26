<script setup>
import { ROLES } from '~/utils/roles'

definePageMeta({
  layout: 'shop',
  middleware: ['auth', 'role'],
  requiredRole: ROLES.ADMIN
})

const { categories, loading, error, fetchCategories, createCategory, updateCategory, deleteCategory } = useShopCategories()

const form = reactive({
  name: '',
  description: ''
})

const editingId = ref('')

const onSubmit = async () => {
  try {
    if (editingId.value) {
      await updateCategory(editingId.value, { ...form })
    } else {
      await createCategory({ ...form })
    }

    form.name = ''
    form.description = ''
    editingId.value = ''
    await fetchCategories()
  } catch (err) {
    window.alert(err?.data?.message || err?.message || 'Action impossible')
  }
}

const onEdit = (category) => {
  editingId.value = category.id
  form.name = category.name || ''
  form.description = category.description || ''
}

const onDelete = async (id) => {
  const confirmed = window.confirm('Supprimer cette categorie ?')
  if (!confirmed) return

  try {
    await deleteCategory(id)
    await fetchCategories()
  } catch (err) {
    window.alert(err?.data?.message || err?.message || 'Suppression impossible')
  }
}

const onCancel = () => {
  editingId.value = ''
  form.name = ''
  form.description = ''
}

onMounted(fetchCategories)
</script>

<template>
  <section class="space-y-6">
    <div>
      <h1 class="text-2xl font-semibold">Categories</h1>
      <p class="text-sm text-slate-400">Gerer les categories de produits.</p>
    </div>

    <form class="space-y-4 rounded-3xl border border-slate-800 bg-slate-900/60 p-6" @submit.prevent="onSubmit">
      <div class="grid gap-4 md:grid-cols-2">
        <div class="space-y-2">
          <label class="block text-xs uppercase tracking-[0.3em] text-slate-400">Nom</label>
          <input
            v-model="form.name"
            type="text"
            class="w-full rounded-2xl border border-slate-800 bg-slate-950/70 px-4 py-3 text-sm outline-none"
            required
          />
        </div>
        <div class="space-y-2">
          <label class="block text-xs uppercase tracking-[0.3em] text-slate-400">Description</label>
          <input
            v-model="form.description"
            type="text"
            class="w-full rounded-2xl border border-slate-800 bg-slate-950/70 px-4 py-3 text-sm outline-none"
          />
        </div>
      </div>

      <div class="flex flex-wrap items-center gap-3">
        <button
          type="submit"
          class="rounded-full bg-cyan-400 px-5 py-2 text-sm font-semibold text-slate-950"
        >
          {{ editingId ? 'Mettre a jour' : 'Ajouter' }}
        </button>
        <button
          v-if="editingId"
          type="button"
          class="rounded-full border border-slate-700 px-5 py-2 text-sm"
          @click="onCancel"
        >
          Annuler
        </button>
      </div>
    </form>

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
            <th class="px-4 py-3">Nom</th>
            <th class="px-4 py-3">Description</th>
            <th class="px-4 py-3">Actions</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-slate-800">
          <tr v-if="loading">
            <td class="px-4 py-4 text-slate-400" colspan="3">Chargement...</td>
          </tr>
          <tr v-else-if="!categories.length">
            <td class="px-4 py-4 text-slate-400" colspan="3">Aucune categorie.</td>
          </tr>
          <tr v-for="category in categories" :key="category.id" class="hover:bg-slate-900/40">
            <td class="px-4 py-4 text-slate-200">{{ category.name }}</td>
            <td class="px-4 py-4 text-slate-400">{{ category.description || 'N/A' }}</td>
            <td class="px-4 py-4">
              <div class="flex items-center gap-2">
                <button
                  type="button"
                  class="rounded-lg border border-slate-700 px-2 py-1 text-xs text-slate-200"
                  @click="onEdit(category)"
                >
                  Modifier
                </button>
                <button
                  type="button"
                  class="rounded-lg border border-rose-500/60 px-2 py-1 text-xs text-rose-200"
                  @click="onDelete(category.id)"
                >
                  Supprimer
                </button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>
</template>
