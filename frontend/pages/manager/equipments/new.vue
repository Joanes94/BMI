<script setup>
import { Icon } from '@iconify/vue'
import { ROLES } from '~/utils/roles'

definePageMeta({
  layout: 'manager',
  middleware: ['auth', 'role'],
  requiredRole: ROLES.GESTIONNAIRE
})

const { createEquipment, uploadImage } = useEquipments()

const form = reactive({
  name: '',
  type: '',
  manufacturer: '',
  serialNumber: '',
  installationDate: '',
  status: 'ACTIVE'
})

const imageFile = ref(null)
const imagePreview = ref('')
const pending = ref(false)
const error = ref('')

const onFileChange = (event) => {
  const file = event.target.files?.[0]
  imageFile.value = file || null
  imagePreview.value = file ? URL.createObjectURL(file) : ''
}

const buildPayload = () => ({
  ...form,
  installationDate: form.installationDate
    ? new Date(form.installationDate).toISOString()
    : undefined
})

const onSubmit = async () => {
  error.value = ''
  pending.value = true

  try {
    const payload = buildPayload()
    const created = await createEquipment(payload)
    const equipmentId = created?.id

    if (equipmentId && imageFile.value) {
      await uploadImage(equipmentId, imageFile.value)
    }

    await navigateTo('/manager/dashboard')
  } catch (err) {
    error.value = err?.data?.message || err?.message || 'Creation impossible'
  } finally {
    pending.value = false
  }
}
</script>

<template>
  <section class="mx-auto max-w-4xl space-y-6">
    <div class="flex items-center justify-between">
      <div>
        <h1 class="text-2xl font-semibold">Ajouter un equipement</h1>
        <p class="text-sm text-slate-400">Renseignez les informations de la machine.</p>
      </div>
      <NuxtLink to="/manager/dashboard" class="text-sm text-slate-400 hover:text-slate-200">
        Retour
      </NuxtLink>
    </div>

    <div
      v-if="error"
      class="rounded-2xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-200"
    >
      {{ error }}
    </div>

    <form class="space-y-6 rounded-3xl border border-slate-800 bg-slate-900/60 p-8" @submit.prevent="onSubmit">
      <div class="grid gap-4 md:grid-cols-2">
        <div class="space-y-2">
          <label class="block text-xs uppercase tracking-[0.3em] text-slate-400">Nom</label>
          <input
            v-model="form.name"
            type="text"
            required
            class="w-full rounded-2xl border border-slate-800 bg-slate-950/70 px-4 py-3 text-sm outline-none"
          />
        </div>
        <div class="space-y-2">
          <label class="block text-xs uppercase tracking-[0.3em] text-slate-400">Type</label>
          <input
            v-model="form.type"
            type="text"
            required
            class="w-full rounded-2xl border border-slate-800 bg-slate-950/70 px-4 py-3 text-sm outline-none"
          />
        </div>
      </div>

      <div class="grid gap-4 md:grid-cols-2">
        <div class="space-y-2">
          <label class="block text-xs uppercase tracking-[0.3em] text-slate-400">Fabricant</label>
          <input
            v-model="form.manufacturer"
            type="text"
            required
            class="w-full rounded-2xl border border-slate-800 bg-slate-950/70 px-4 py-3 text-sm outline-none"
          />
        </div>
        <div class="space-y-2">
          <label class="block text-xs uppercase tracking-[0.3em] text-slate-400">Numero serie</label>
          <input
            v-model="form.serialNumber"
            type="text"
            required
            class="w-full rounded-2xl border border-slate-800 bg-slate-950/70 px-4 py-3 text-sm outline-none"
          />
        </div>
      </div>

      <div class="grid gap-4 md:grid-cols-2">
        <div class="space-y-2">
          <label class="block text-xs uppercase tracking-[0.3em] text-slate-400">Date installation</label>
          <input
            v-model="form.installationDate"
            type="datetime-local"
            required
            class="w-full rounded-2xl border border-slate-800 bg-slate-950/70 px-4 py-3 text-sm outline-none"
          />
        </div>
        <div class="space-y-2">
          <label class="block text-xs uppercase tracking-[0.3em] text-slate-400">Statut</label>
          <select
            v-model="form.status"
            class="w-full rounded-2xl border border-slate-800 bg-slate-950/70 px-4 py-3 text-sm outline-none"
          >
            <option value="ACTIVE">ACTIVE</option>
            <option value="MAINTENANCE">MAINTENANCE</option>
            <option value="BREAKDOWN">BREAKDOWN</option>
          </select>
        </div>
      </div>

      <div class="space-y-3">
        <label class="block text-xs uppercase tracking-[0.3em] text-slate-400">Photo equipement</label>
        <div class="flex flex-wrap items-center gap-4">
          <label class="flex cursor-pointer items-center gap-2 rounded-2xl border border-slate-700 px-4 py-2 text-sm transition hover:border-slate-500">
            <Icon icon="mdi:image-plus-outline" class="h-5 w-5 text-cyan-300" />
            <span>Ajouter une photo</span>
            <input
              type="file"
              accept="image/png,image/jpeg"
              class="hidden"
              @change="onFileChange"
            />
          </label>
          <div v-if="imagePreview" class="h-20 w-20 overflow-hidden rounded-2xl border border-slate-800">
            <img :src="imagePreview" alt="Preview" class="h-full w-full object-cover" />
          </div>
        </div>
      </div>

      <button
        type="submit"
        :disabled="pending"
        class="w-full rounded-2xl bg-cyan-400 px-6 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-300 disabled:cursor-not-allowed disabled:opacity-70"
      >
        {{ pending ? 'Creation...' : 'Enregistrer' }}
      </button>
    </form>
  </section>
</template>
