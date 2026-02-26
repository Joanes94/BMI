<script setup>
const { isAuthenticated, logout } = useAuth()

const onLogout = async () => {
  await logout()
  await navigateTo('/')
}
</script>

<template>
  <div class="min-h-screen bg-slate-950 text-slate-100">
    <header class="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 px-6 py-5 md:px-12">
      <div class="flex items-center gap-3">
        <span class="font-serif text-2xl tracking-[0.4em]">BMI</span>
        <span class="text-xs uppercase tracking-[0.3em] text-slate-400">Maintenance industrielle</span>
      </div>
      <div class="flex items-center gap-3">
        <NuxtLink
          v-if="!isAuthenticated"
          to="/login"
          class="rounded-full border border-slate-700 px-4 py-2 text-sm transition hover:border-slate-500"
        >
          Connexion
        </NuxtLink>
        <NuxtLink
          v-if="!isAuthenticated"
          to="/register"
          class="rounded-full bg-cyan-400 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-cyan-300"
        >
          Inscription
        </NuxtLink>
        <button
          v-if="isAuthenticated"
          type="button"
          class="rounded-full border border-slate-700 px-4 py-2 text-sm transition hover:border-slate-500"
          @click="onLogout"
        >
          Deconnexion
        </button>
        <NuxtLink
          v-if="isAuthenticated"
          to="/profile"
          class="rounded-full border border-slate-700 px-4 py-2 text-sm transition hover:border-slate-500"
        >
          Mon profil
        </NuxtLink>
      </div>
    </header>
    <main class="px-6 py-8 md:px-12">
      <slot />
    </main>
  </div>
</template>
