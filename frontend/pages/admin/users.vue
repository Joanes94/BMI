<script setup>
import { ROLES } from '~/utils/roles'

definePageMeta({
  layout: 'admin',
  middleware: ['auth', 'role'],
  requiredRole: ROLES.ADMIN
})

const { users, loading, error, fetchUsers, changeRole, toggleStatus, deleteUser } = useUsers()

const roles = ['ADMIN', 'GESTIONNAIRE', 'TECHNICIEN']

const techniciansCount = computed(() => users.value.filter((user) => user.role === 'TECHNICIEN').length)

onMounted(async () => {
  await fetchUsers()
})

const onRoleChange = async (uid, role) => {
  try {
    await changeRole(uid, role)
    await fetchUsers()
  } catch (err) {
    window.alert(err?.data?.message || err?.message || 'Mise a jour impossible')
  }
}

const onToggleStatus = async (uid) => {
  try {
    await toggleStatus(uid)
    await fetchUsers()
  } catch (err) {
    window.alert(err?.data?.message || err?.message || 'Mise a jour impossible')
  }
}

const onDelete = async (uid) => {
  const confirmed = window.confirm('Supprimer cet utilisateur ?')
  if (!confirmed) return

  try {
    await deleteUser(uid)
    await fetchUsers()
  } catch (err) {
    window.alert(err?.data?.message || err?.message || 'Suppression impossible')
  }
}
</script>

<template>
  <section class="space-y-6">
    <div>
      <h1 class="text-2xl font-semibold">Utilisateurs</h1>
      <p class="text-sm text-slate-400">Liste complete des utilisateurs.</p>
    </div>

    <div class="grid gap-4 md:grid-cols-2">
      <div class="rounded-2xl border border-slate-800 bg-slate-900/60 p-4">
        <div class="text-xs uppercase tracking-[0.25em] text-slate-400">Techniciens</div>
        <div class="mt-3 text-2xl font-semibold">{{ techniciansCount }}</div>
      </div>
      <div class="rounded-2xl border border-slate-800 bg-slate-900/60 p-4">
        <div class="text-xs uppercase tracking-[0.25em] text-slate-400">Utilisateurs globaux</div>
        <div class="mt-3 text-2xl font-semibold">{{ users.length }}</div>
      </div>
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
            <th class="px-4 py-3">Nom</th>
            <th class="px-4 py-3">Email</th>
            <th class="px-4 py-3">Role</th>
            <th class="px-4 py-3">Statut</th>
            <th class="px-4 py-3">Telephone</th>
            <th class="px-4 py-3">Actions</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-slate-800">
          <tr v-if="loading">
            <td class="px-4 py-4 text-slate-400" colspan="6">Chargement...</td>
          </tr>
          <tr v-else-if="!users.length">
            <td class="px-4 py-4 text-slate-400" colspan="6">Aucun utilisateur.</td>
          </tr>
          <tr v-for="user in users" :key="user.uid || user.id" class="hover:bg-slate-900/40">
            <td class="px-4 py-4">
              <div class="font-medium text-slate-100">{{ user.nom }} {{ user.prenoms }}</div>
            </td>
            <td class="px-4 py-4 text-slate-300">{{ user.email }}</td>
            <td class="px-4 py-4 text-slate-300">{{ user.role }}</td>
            <td class="px-4 py-4">
              <span
                class="rounded-full px-3 py-1 text-xs"
                :class="user.actif ? 'bg-emerald-500/15 text-emerald-300' : 'bg-rose-500/15 text-rose-300'"
              >
                {{ user.actif ? 'Actif' : 'Inactif' }}
              </span>
            </td>
            <td class="px-4 py-4 text-slate-300">{{ user.telephone }}</td>
            <td class="px-4 py-4">
              <div class="flex flex-wrap items-center gap-2">
                <select
                  :value="user.role"
                  class="rounded-lg border border-slate-700 bg-slate-950/70 px-2 py-1 text-xs text-slate-200"
                  @change="onRoleChange(user.uid || user.id, $event.target.value)"
                >
                  <option v-for="role in roles" :key="role" :value="role">
                    {{ role }}
                  </option>
                </select>
                <button
                  type="button"
                  class="rounded-lg border border-slate-700 px-2 py-1 text-xs text-slate-200 transition hover:border-slate-500"
                  @click="onToggleStatus(user.uid || user.id)"
                >
                  {{ user.actif ? 'Desactiver' : 'Activer' }}
                </button>
                <button
                  type="button"
                  class="rounded-lg border border-rose-500/60 px-2 py-1 text-xs text-rose-200 transition hover:border-rose-400"
                  @click="onDelete(user.uid || user.id)"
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
