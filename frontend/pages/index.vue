<script setup>
import { Icon } from '@iconify/vue'

const { isAuthenticated, redirectToDashboard } = useAuth()

const goToDashboard = async () => {
  await redirectToDashboard()
}

const highlights = [
  {
    icon: 'mdi:factory',
    title: 'Equipements sous controle',
    text: 'Centralisez les informations machines et les statuts en temps reel.'
  },
  {
    icon: 'mdi:calendar-clock',
    title: 'Maintenances planifiees',
    text: 'Orchestrez les interventions et reduisez les arrets critiques.'
  },
  {
    icon: 'mdi:alert-octagon-outline',
    title: 'Gestion des pannes',
    text: 'Suivez les incidents et gardez un historique precis.'
  }
]
</script>

<template>
  <div class="min-h-screen bg-slate-950 text-slate-100">
    <header class="px-6 py-6 md:px-12">
      <div class="flex items-center justify-between">
        <div class="flex items-center gap-3">
          <span class="font-serif text-2xl tracking-[0.4em]">BMI</span>
          <span class="hidden text-xs uppercase tracking-[0.3em] text-slate-400 md:block">
            Maintenance industrielle
          </span>
        </div>
        <div class="flex items-center gap-3">
          <NuxtLink
            to="/login"
            class="rounded-full border border-slate-700 px-4 py-2 text-sm transition hover:border-slate-500"
          >
            Connexion
          </NuxtLink>
          <NuxtLink
            to="/register"
            class="rounded-full bg-cyan-400 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-cyan-300"
          >
            Inscription
          </NuxtLink>
        </div>
      </div>
    </header>

    <main class="mx-auto grid max-w-6xl gap-10 px-6 pb-16 pt-6 md:grid-cols-[1.2fr_0.8fr] md:px-12">
      <section class="rounded-3xl border border-slate-800 bg-gradient-to-br from-slate-900 via-slate-900/80 to-slate-950 p-8 md:p-12">
        <div class="flex items-center gap-3 text-xs uppercase tracking-[0.4em] text-slate-400">
          <span class="h-px w-12 bg-slate-700" />
          Plateforme modulaire
        </div>
        <h1 class="mt-6 text-3xl font-semibold leading-tight md:text-5xl">
          Ordonnez vos interventions et optimisez la disponibilite des machines.
        </h1>
        <p class="mt-5 max-w-xl text-lg text-slate-300">
          Un cockpit unique pour les gestionnaires, techniciens et administrateurs. Pilotez
          les equipements, planifiez les maintenances et tracez chaque panne.
        </p>
        <div class="mt-8 flex flex-wrap gap-4">
          <NuxtLink
            to="/register"
            class="rounded-full bg-cyan-400 px-6 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-300"
          >
            Creer un compte
          </NuxtLink>
          <NuxtLink
            to="/login"
            class="rounded-full border border-slate-700 px-6 py-3 text-sm transition hover:border-slate-500"
          >
            Se connecter
          </NuxtLink>
          <button
            v-if="isAuthenticated"
            type="button"
            class="rounded-full border border-slate-600 px-6 py-3 text-sm text-slate-200 transition hover:border-slate-400"
            @click="goToDashboard"
          >
            Aller au dashboard
          </button>
        </div>
      </section>

      <aside class="space-y-6">
        <div class="rounded-3xl border border-slate-800 bg-slate-900/70 p-6">
          <div class="text-xs uppercase tracking-[0.35em] text-slate-400">Modules cles</div>
          <div class="mt-6 space-y-4">
            <div
              v-for="highlight in highlights"
              :key="highlight.title"
              class="flex gap-4 rounded-2xl border border-slate-800 bg-slate-950/70 p-4"
            >
              <div class="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-400/10 text-cyan-300">
                <Icon :icon="highlight.icon" class="h-5 w-5" />
              </div>
              <div>
                <div class="text-sm font-semibold">{{ highlight.title }}</div>
                <p class="mt-1 text-sm text-slate-400">{{ highlight.text }}</p>
              </div>
            </div>
          </div>
        </div>

        <div class="rounded-3xl border border-slate-800 bg-gradient-to-br from-cyan-400/20 via-slate-900 to-slate-950 p-6">
          <div class="text-xs uppercase tracking-[0.35em] text-cyan-200">Role-based access</div>
          <p class="mt-3 text-sm text-slate-200">
            Des tableaux de bord adaptes aux administrateurs, gestionnaires et techniciens.
          </p>
        </div>
      </aside>
    </main>
  </div>
</template>
