<script setup>
import { Icon } from '@iconify/vue'
import { useEquipments } from '~/composables/useEquipments'

const props = defineProps({
  items: {
    type: Array,
    default: () => []
  },
  loading: {
    type: Boolean,
    default: false
  },
  showEdit: {
    type: Boolean,
    default: true
  },
  editBasePath: {
    type: String,
    default: '/manager/equipments'
  }
})

const emit = defineEmits(['delete'])
const { toProxyImageUrl } = useEquipments()
const failedImages = ref(new Set())

const markFailed = (id) => {
  failedImages.value.add(id)
}

const statusClass = (status) => {
  switch (status) {
    case 'ACTIVE':
      return 'bg-emerald-500/15 text-emerald-300'
    case 'MAINTENANCE':
      return 'bg-amber-500/15 text-amber-300'
    case 'BREAKDOWN':
      return 'bg-rose-500/15 text-rose-300'
    default:
      return 'bg-slate-500/15 text-slate-300'
  }
}
</script>

<template>
  <div class="overflow-hidden rounded-2xl border border-slate-800">
    <table class="w-full text-sm">
      <thead class="bg-slate-900/70 text-left text-xs uppercase tracking-[0.25em] text-slate-400">
        <tr>
          <th class="px-4 py-3">Equipement</th>
          <th class="px-4 py-3">Type</th>
          <th class="px-4 py-3">Fabricant</th>
          <th class="px-4 py-3">Statut</th>
          <th class="px-4 py-3">Actions</th>
        </tr>
      </thead>
      <tbody class="divide-y divide-slate-800">
        <tr v-if="loading">
          <td class="px-4 py-5 text-slate-400" colspan="5">Chargement...</td>
        </tr>
        <tr v-else-if="!items.length">
          <td class="px-4 py-5 text-slate-400" colspan="5">Aucun equipement disponible.</td>
        </tr>
        <tr v-for="item in items" :key="item.id" class="hover:bg-slate-900/40">
          <td class="px-4 py-4">
            <div class="flex items-center gap-3">
              <div class="h-10 w-10 overflow-hidden rounded-xl border border-slate-800 bg-slate-900">
                <img
                  v-if="toProxyImageUrl(item.imageUrl) && !failedImages.has(item.id)"
                  :src="toProxyImageUrl(item.imageUrl)"
                  :alt="item.name"
                  class="h-full w-full object-cover"
                  @error="markFailed(item.id)"
                />
                <div v-else class="flex h-full w-full items-center justify-center text-slate-600">
                  <Icon icon="mdi:robot-industrial" class="h-5 w-5" />
                </div>
              </div>
              <div>
                <div class="font-medium text-slate-100">{{ item.name }}</div>
                <div class="text-xs text-slate-500">{{ item.serialNumber }}</div>
              </div>
            </div>
          </td>
          <td class="px-4 py-4 text-slate-300">{{ item.type }}</td>
          <td class="px-4 py-4 text-slate-300">{{ item.manufacturer }}</td>
          <td class="px-4 py-4">
            <span class="rounded-full px-3 py-1 text-xs" :class="statusClass(item.status)">
              {{ item.status || 'N/A' }}
            </span>
          </td>
          <td class="px-4 py-4">
            <div class="flex items-center gap-2">
              <NuxtLink
                v-if="showEdit"
                :to="`${editBasePath}/${item.id}`"
                class="rounded-lg border border-slate-700 px-2 py-1 text-xs text-slate-200 transition hover:border-slate-500"
              >
                <Icon icon="mdi:pencil-outline" class="h-4 w-4" />
              </NuxtLink>
              <button
                type="button"
                class="rounded-lg border border-rose-500/60 px-2 py-1 text-xs text-rose-200 transition hover:border-rose-400"
                @click="emit('delete', item.id)"
              >
                <Icon icon="mdi:trash-can-outline" class="h-4 w-4" />
              </button>
            </div>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
