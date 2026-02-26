<script setup>
const { logout } = useAuth()
const route = useRoute()

const items = [
  { label: 'Dashboard', to: '/admin/dashboard' },
  { label: 'Utilisateurs', to: '/admin/users' },
  { label: 'Equipements', to: '/admin/equipments' },
  { label: 'Maintenances', to: '/admin/maintenances' },
  { label: 'Pannes', to: '/admin/breakdowns' },
  { label: 'E-Commerce', to: '/shop' },
  { label: 'Mon profil', to: '/profile' }
]

const onLogout = async () => {
  await logout()
  await navigateTo('/login')
}
</script>

<template>
  <div class="min-h-screen bg-slate-950 text-slate-100 md:grid md:grid-cols-[260px_1fr]">
    <aside class="flex flex-col gap-6 border-r border-slate-800 bg-slate-900/70 px-6 py-8">
      <div>
        <div class="font-serif text-2xl tracking-[0.35em]">BMI</div>
        <div class="mt-2 text-xs uppercase tracking-[0.35em] text-slate-400">Admin</div>
      </div>
      <nav class="flex-1 space-y-2">
        <NuxtLink
          v-for="item in items"
          :key="item.to"
          :to="item.to"
          class="block rounded-xl px-4 py-2 text-sm transition"
          :class="route.path === item.to ? 'bg-cyan-400/15 text-cyan-200' : 'text-slate-300 hover:bg-slate-800'"
        >
          {{ item.label }}
        </NuxtLink>
      </nav>
      <button
        type="button"
        class="rounded-xl border border-slate-700 px-4 py-2 text-sm transition hover:border-slate-500"
        @click="onLogout"
      >
        Deconnexion
      </button>
    </aside>
    <main class="px-6 py-8 md:px-10">
      <slot />
    </main>
  </div>
</template>
