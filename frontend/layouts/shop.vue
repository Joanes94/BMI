<script setup>
const { logout, role } = useAuth()
const route = useRoute()

const isAdmin = computed(() => role.value === 'ADMIN')

const items = [
  { label: 'Boutique', to: '/shop' },
  { label: 'Panier', to: '/shop/cart' },
  { label: 'Commandes', to: '/shop/orders' },
  { label: 'Mon profil', to: '/profile' }
]

const adminItems = [
  { label: 'Categories', to: '/shop/admin/categories' },
  { label: 'Produits', to: '/shop/admin/products' }
]

const adminDashboardItems = [
  { label: 'Admin', to: '/admin/dashboard' },
  { label: 'Utilisateurs', to: '/admin/users' },
  { label: 'Equipements', to: '/admin/equipments' },
  { label: 'Maintenances', to: '/admin/maintenances' },
  { label: 'Pannes', to: '/admin/breakdowns' }
]

const onLogout = async () => {
  await logout()
  await navigateTo('/')
}
</script>

<template>
  <div class="min-h-screen bg-slate-950 text-slate-100">
    <div v-if="isAdmin" class="md:grid md:grid-cols-[260px_1fr]">
      <aside class="border-r border-slate-800 bg-slate-900/70 px-6 py-8 md:sticky md:top-0 md:h-screen">
        <div>
          <div class="font-serif text-2xl tracking-[0.35em]">BMI</div>
          <div class="mt-2 text-xs uppercase tracking-[0.35em] text-slate-400">Shop</div>
        </div>
        <nav class="mt-6 space-y-2">
          <div class="text-xs uppercase tracking-[0.35em] text-slate-500">Boutique</div>
          <NuxtLink
            v-for="item in items"
            :key="item.to"
            :to="item.to"
            class="block rounded-xl px-4 py-2 text-sm transition"
            :class="route.path === item.to ? 'bg-cyan-400/15 text-cyan-200' : 'text-slate-300 hover:bg-slate-800'"
          >
            {{ item.label }}
          </NuxtLink>
          <NuxtLink
            v-for="item in adminItems"
            :key="item.to"
            :to="item.to"
            class="block rounded-xl px-4 py-2 text-sm transition"
            :class="route.path === item.to ? 'bg-amber-400/15 text-amber-200' : 'text-slate-300 hover:bg-slate-800'"
          >
            {{ item.label }}
          </NuxtLink>
        </nav>

        <nav class="mt-8 space-y-2">
          <div class="text-xs uppercase tracking-[0.35em] text-slate-500">Dashboard</div>
          <NuxtLink
            v-for="item in adminDashboardItems"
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
          class="mt-8 w-full rounded-xl border border-slate-700 px-4 py-2 text-sm transition hover:border-slate-500"
          @click="onLogout"
        >
          Deconnexion
        </button>
      </aside>
      <main class="px-6 py-8 md:px-10">
        <slot />
      </main>
    </div>

    <div v-else>
      <header class="border-b border-slate-800 px-6 py-5">
        <div class="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4">
          <div class="flex items-center gap-3">
            <span class="font-serif text-2xl tracking-[0.35em]">BMI</span>
            <span class="text-xs uppercase tracking-[0.35em] text-slate-400">Shop</span>
          </div>
          <nav class="flex flex-wrap items-center gap-2">
            <NuxtLink
              v-for="item in items"
              :key="item.to"
              :to="item.to"
              class="rounded-full px-4 py-2 text-sm transition"
              :class="route.path === item.to ? 'bg-cyan-400/15 text-cyan-200' : 'text-slate-300 hover:bg-slate-900'"
            >
              {{ item.label }}
            </NuxtLink>
          </nav>
          <button
            type="button"
            class="rounded-full border border-slate-700 px-4 py-2 text-sm transition hover:border-slate-500"
            @click="onLogout"
          >
            Deconnexion
          </button>
        </div>
      </header>

      <main class="mx-auto max-w-6xl px-6 py-10">
        <slot />
      </main>
    </div>
  </div>
</template>
