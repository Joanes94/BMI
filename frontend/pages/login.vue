<script setup>
import { Icon } from '@iconify/vue'

const { isAuthenticated, login, redirectToDashboard } = useAuth()
const route = useRoute()

const form = reactive({
  email: '',
  password: ''
})

const pending = ref(false)
const error = ref('')
const registered = computed(() => route.query.registered === '1')

const onSubmit = async () => {
  error.value = ''
  pending.value = true

  try {
    await login(form)
    await redirectToDashboard()
  } catch (err) {
    error.value = err?.data?.message || err?.message || 'Connexion impossible'
  } finally {
    pending.value = false
  }
}

onMounted(async () => {
  if (isAuthenticated.value) {
    await redirectToDashboard()
  }
})
</script>

<template>
  <div class="min-h-screen bg-slate-950 text-slate-100">
    <div class="mx-auto flex min-h-screen max-w-5xl items-center px-6 py-12">
      <div class="grid w-full gap-10 rounded-3xl border border-slate-800 bg-slate-900/60 p-8 shadow-2xl md:grid-cols-[0.95fr_1.05fr] md:p-12">
        <div class="space-y-6">
          <div class="font-serif text-2xl tracking-[0.35em]">BMI</div>
          <div class="space-y-2">
            <h1 class="text-3xl font-semibold">Connexion</h1>
            <p class="text-sm text-slate-400">
              Accedez a votre tableau de bord selon votre role.
            </p>
          </div>
          <div class="space-y-3 text-sm text-slate-400">
            <div class="flex items-center gap-2">
              <Icon icon="mdi:shield-account" class="h-4 w-4 text-cyan-300" />
              Authentification securisee
            </div>
            <div class="flex items-center gap-2">
              <Icon icon="mdi:clipboard-check-outline" class="h-4 w-4 text-cyan-300" />
              Suivi des interventions en temps reel
            </div>
          </div>
        </div>

        <form class="space-y-6" @submit.prevent="onSubmit">
          <div
            v-if="registered"
            class="rounded-2xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200"
          >
            Compte cree. Vous pouvez maintenant vous connecter.
          </div>

          <div
            v-if="error"
            class="rounded-2xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-200"
          >
            {{ error }}
          </div>

          <div class="space-y-4">
            <label class="block text-xs uppercase tracking-[0.3em] text-slate-400">
              Email
            </label>
            <div class="flex items-center gap-3 rounded-2xl border border-slate-800 bg-slate-950/70 px-4 py-3">
              <Icon icon="mdi:email-outline" class="h-5 w-5 text-slate-500" />
              <input
                v-model="form.email"
                type="email"
                placeholder="vous@entreprise.com"
                class="w-full bg-transparent text-sm text-slate-200 outline-none placeholder:text-slate-600"
              />
            </div>
          </div>

          <div class="space-y-4">
            <label class="block text-xs uppercase tracking-[0.3em] text-slate-400">
              Mot de passe
            </label>
            <div class="flex items-center gap-3 rounded-2xl border border-slate-800 bg-slate-950/70 px-4 py-3">
              <Icon icon="mdi:lock-outline" class="h-5 w-5 text-slate-500" />
              <input
                v-model="form.password"
                type="password"
                placeholder="Votre mot de passe"
                class="w-full bg-transparent text-sm text-slate-200 outline-none placeholder:text-slate-600"
              />
            </div>
          </div>

          <button
            type="submit"
            :disabled="pending"
            class="w-full rounded-2xl bg-cyan-400 px-6 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-300 disabled:cursor-not-allowed disabled:opacity-70"
          >
            {{ pending ? 'Connexion...' : 'Se connecter' }}
          </button>

          <div class="flex items-center justify-between text-sm text-slate-400">
            <span>Pas encore de compte ?</span>
            <NuxtLink to="/register" class="text-cyan-300">Creer un compte</NuxtLink>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>
