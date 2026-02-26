<script setup>

definePageMeta({
  middleware: ['auth']
})

const { profile, loading, error, fetchProfile, updateProfile, deleteAccount } = useProfile()
const { logout, redirectToDashboard } = useAuth()

const form = reactive({
  nom: '',
  prenoms: '',
  sexe: 'M',
  telephone: '',
  adresse: ''
})

const saving = ref(false)
const success = ref('')

const fillForm = (data) => {
  form.nom = data?.nom || ''
  form.prenoms = data?.prenoms || ''
  form.sexe = data?.sexe || 'M'
  form.telephone = data?.telephone || ''
  form.adresse = data?.adresse || ''
}

const onSubmit = async () => {
  saving.value = true
  success.value = ''

  try {
    await updateProfile({ ...form })
    success.value = 'Profil mis a jour.'
    await fetchProfile()
  } catch (err) {
    window.alert(err?.data?.message || err?.message || 'Mise a jour impossible')
  } finally {
    saving.value = false
  }
}

const onDelete = async () => {
  const confirmed = window.confirm('Supprimer votre compte ? Cette action est irreversible.')
  if (!confirmed) return

  try {
    await deleteAccount()
    await logout()
    await navigateTo('/')
  } catch (err) {
    window.alert(err?.data?.message || err?.message || 'Suppression impossible')
  }
}

onMounted(async () => {
  await fetchProfile()
  fillForm(profile.value || {})
})

watch(profile, (value) => {
  if (value) {
    fillForm(value)
  }
})
</script>

<template>
  <div class="min-h-screen bg-slate-950 text-slate-100">
    <div class="mx-auto max-w-4xl space-y-6 px-6 py-10">
      <div class="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 class="text-2xl font-semibold">Mon profil</h1>
          <p class="text-sm text-slate-400">Consultez et mettez a jour vos informations.</p>
        </div>
        <button
          type="button"
          class="rounded-full border border-slate-700 px-4 py-2 text-sm transition hover:border-slate-500"
          @click="redirectToDashboard"
        >
          Retour dashboard
        </button>
      </div>

      <div
        v-if="error"
        class="rounded-2xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-200"
      >
        {{ error }}
      </div>

      <div
        v-if="success"
        class="rounded-2xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200"
      >
        {{ success }}
      </div>

      <div v-if="loading" class="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 text-slate-400">
        Chargement...
      </div>

      <form v-else class="space-y-5 rounded-3xl border border-slate-800 bg-slate-900/60 p-6" @submit.prevent="onSubmit">
        <div class="grid gap-4 md:grid-cols-2">
          <div class="space-y-2">
            <label class="block text-xs uppercase tracking-[0.3em] text-slate-400">Nom</label>
            <input
              v-model="form.nom"
              type="text"
              class="w-full rounded-2xl border border-slate-800 bg-slate-950/70 px-4 py-3 text-sm outline-none"
            />
          </div>
          <div class="space-y-2">
            <label class="block text-xs uppercase tracking-[0.3em] text-slate-400">Prenoms</label>
            <input
              v-model="form.prenoms"
              type="text"
              class="w-full rounded-2xl border border-slate-800 bg-slate-950/70 px-4 py-3 text-sm outline-none"
            />
          </div>
        </div>

        <div class="grid gap-4 md:grid-cols-2">
          <div class="space-y-2">
            <label class="block text-xs uppercase tracking-[0.3em] text-slate-400">Sexe</label>
            <select
              v-model="form.sexe"
              class="w-full rounded-2xl border border-slate-800 bg-slate-950/70 px-4 py-3 text-sm outline-none"
            >
              <option value="M">M</option>
              <option value="F">F</option>
            </select>
          </div>
          <div class="space-y-2">
            <label class="block text-xs uppercase tracking-[0.3em] text-slate-400">Telephone</label>
            <input
              v-model="form.telephone"
              type="text"
              class="w-full rounded-2xl border border-slate-800 bg-slate-950/70 px-4 py-3 text-sm outline-none"
            />
          </div>
        </div>

        <div class="space-y-2">
          <label class="block text-xs uppercase tracking-[0.3em] text-slate-400">Adresse</label>
          <input
            v-model="form.adresse"
            type="text"
            class="w-full rounded-2xl border border-slate-800 bg-slate-950/70 px-4 py-3 text-sm outline-none"
          />
        </div>

        <div class="flex flex-wrap items-center gap-3">
          <button
            type="submit"
            :disabled="saving"
            class="rounded-2xl bg-cyan-400 px-6 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-300 disabled:cursor-not-allowed disabled:opacity-70"
          >
            {{ saving ? 'Enregistrement...' : 'Enregistrer' }}
          </button>
          <button
            type="button"
            class="rounded-2xl border border-rose-500/60 px-6 py-3 text-sm text-rose-200 transition hover:border-rose-400"
            @click="onDelete"
          >
            Supprimer mon compte
          </button>
        </div>
      </form>
    </div>
  </div>
</template>
