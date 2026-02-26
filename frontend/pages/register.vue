<script setup>
import { Icon } from '@iconify/vue'

const { register } = useAuth()

const form = reactive({
  nom: '',
  prenoms: '',
  email: '',
  sexe: 'M',
  role: 'TECHNICIEN',
  telephone: '',
  password: '',
  passwordConfirm: ''
})

const pending = ref(false)
const error = ref('')
const success = ref('')

const onSubmit = async () => {
  error.value = ''
  success.value = ''
  pending.value = true

  try {
    await register({ ...form })
    success.value = 'Compte cree. Vous pouvez vous connecter.'
    await navigateTo('/login?registered=1')
  } catch (err) {
    error.value = err?.data?.message || err?.message || 'Inscription impossible'
  } finally {
    pending.value = false
  }
}
</script>

<template>
  <div class="min-h-screen bg-slate-950 text-slate-100">
    <div class="mx-auto flex min-h-screen max-w-5xl items-center px-6 py-12">
      <div class="grid w-full gap-10 rounded-3xl border border-slate-800 bg-slate-900/60 p-8 shadow-2xl md:grid-cols-[1.05fr_0.95fr] md:p-12">
        <form class="space-y-5" @submit.prevent="onSubmit">
          <div class="font-serif text-2xl tracking-[0.35em]">BMI</div>
          <div>
            <h1 class="text-3xl font-semibold">Inscription</h1>
            <p class="mt-2 text-sm text-slate-400">
              Creez un compte pour acceder a votre tableau de bord.
            </p>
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

          <div class="grid gap-4 md:grid-cols-2">
            <div class="space-y-2">
              <label class="block text-xs uppercase tracking-[0.3em] text-slate-400">Nom</label>
              <input
                v-model="form.nom"
                type="text"
                placeholder="Nom"
                class="w-full rounded-2xl border border-slate-800 bg-slate-950/70 px-4 py-3 text-sm outline-none placeholder:text-slate-600"
              />
            </div>
            <div class="space-y-2">
              <label class="block text-xs uppercase tracking-[0.3em] text-slate-400">Prenoms</label>
              <input
                v-model="form.prenoms"
                type="text"
                placeholder="Prenoms"
                class="w-full rounded-2xl border border-slate-800 bg-slate-950/70 px-4 py-3 text-sm outline-none placeholder:text-slate-600"
              />
            </div>
          </div>

          <div class="space-y-2">
            <label class="block text-xs uppercase tracking-[0.3em] text-slate-400">Email</label>
            <div class="flex items-center gap-3 rounded-2xl border border-slate-800 bg-slate-950/70 px-4 py-3">
              <Icon icon="mdi:email-outline" class="h-5 w-5 text-slate-500" />
              <input
                v-model="form.email"
                type="email"
                placeholder="vous@entreprise.com"
                class="w-full bg-transparent text-sm outline-none placeholder:text-slate-600"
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
              <label class="block text-xs uppercase tracking-[0.3em] text-slate-400">Role</label>
              <select
                v-model="form.role"
                class="w-full rounded-2xl border border-slate-800 bg-slate-950/70 px-4 py-3 text-sm outline-none"
              >
                <option value="ADMIN">ADMIN</option>
                <option value="GESTIONNAIRE">GESTIONNAIRE</option>
                <option value="TECHNICIEN">TECHNICIEN</option>
                <option value="CLIENT">CLIENT</option>
              </select>
            </div>
          </div>

          <div class="space-y-2">
            <label class="block text-xs uppercase tracking-[0.3em] text-slate-400">Telephone</label>
            <input
              v-model="form.telephone"
              type="text"
              placeholder="Numero"
              class="w-full rounded-2xl border border-slate-800 bg-slate-950/70 px-4 py-3 text-sm outline-none placeholder:text-slate-600"
            />
          </div>

          <div class="grid gap-4 md:grid-cols-2">
            <div class="space-y-2">
              <label class="block text-xs uppercase tracking-[0.3em] text-slate-400">Mot de passe</label>
              <div class="flex items-center gap-3 rounded-2xl border border-slate-800 bg-slate-950/70 px-4 py-3">
                <Icon icon="mdi:lock-outline" class="h-5 w-5 text-slate-500" />
                <input
                  v-model="form.password"
                  type="password"
                  placeholder="Mot de passe"
                  class="w-full bg-transparent text-sm outline-none placeholder:text-slate-600"
                />
              </div>
            </div>
            <div class="space-y-2">
              <label class="block text-xs uppercase tracking-[0.3em] text-slate-400">Confirmer</label>
              <div class="flex items-center gap-3 rounded-2xl border border-slate-800 bg-slate-950/70 px-4 py-3">
                <Icon icon="mdi:lock-check-outline" class="h-5 w-5 text-slate-500" />
                <input
                  v-model="form.passwordConfirm"
                  type="password"
                  placeholder="Confirmer"
                  class="w-full bg-transparent text-sm outline-none placeholder:text-slate-600"
                />
              </div>
            </div>
          </div>

          <button
            type="submit"
            :disabled="pending"
            class="w-full rounded-2xl bg-cyan-400 px-6 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-300 disabled:cursor-not-allowed disabled:opacity-70"
          >
            {{ pending ? 'Creation...' : 'Creer le compte' }}
          </button>

          <div class="flex items-center justify-between text-sm text-slate-400">
            <span>Deja un compte ?</span>
            <NuxtLink to="/login" class="text-cyan-300">Connexion</NuxtLink>
          </div>
        </form>

        <div class="space-y-6 rounded-2xl border border-slate-800 bg-slate-950/70 p-6">
          <div class="text-xs uppercase tracking-[0.35em] text-slate-400">Processus</div>
          <div class="space-y-4 text-sm text-slate-300">
            <div class="flex items-start gap-3">
              <Icon icon="mdi:account-plus-outline" class="mt-1 h-5 w-5 text-cyan-300" />
              <span>Renseignez vos informations pour creer votre profil.</span>
            </div>
            <div class="flex items-start gap-3">
              <Icon icon="mdi:shield-check-outline" class="mt-1 h-5 w-5 text-cyan-300" />
              <span>Votre role determine le tableau de bord accessible.</span>
            </div>
            <div class="flex items-start gap-3">
              <Icon icon="mdi:clipboard-text-outline" class="mt-1 h-5 w-5 text-cyan-300" />
              <span>Accedez immediatement a vos outils de maintenance.</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
