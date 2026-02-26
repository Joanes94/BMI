<script setup>
import { Icon } from '@iconify/vue'
import { ROLES } from '~/utils/roles'

definePageMeta({
  layout: 'manager',
  middleware: ['auth', 'role'],
  requiredRole: ROLES.GESTIONNAIRE
})

const route = useRoute()
const { getEquipment, updateEquipment, uploadImage, toProxyImageUrl } = useEquipments()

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
const loading = ref(true)
const error = ref('')

const toInputDate = (value) => {
  if (!value) return ''
  let date

  if (typeof value === 'string' || value instanceof Date) {
    date = new Date(value)
  } else if (typeof value === 'object' && value._seconds) {
    date = new Date(value._seconds * 1000)
  } else if (typeof value === 'object' && value.seconds) {
    date = new Date(value.seconds * 1000)
  }

  if (!date || Number.isNaN(date.getTime())) {
    return ''
  }

  const offset = date.getTimezoneOffset() * 60000
  return new Date(date.getTime() - offset).toISOString().slice(0, 16)
}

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

const loadEquipment = async () => {
  loading.value = true
  error.value = ''

  try {
    const data = await getEquipment(route.params.id)
    form.name = data.name || ''
    form.type = data.type || ''
    form.manufacturer = data.manufacturer || ''
    form.serialNumber = data.serialNumber || ''
    form.installationDate = toInputDate(data.installationDate)
    form.status = data.status || 'ACTIVE'
    imagePreview.value = toProxyImageUrl(data.imageUrl)
  } catch (err) {
    error.value = err?.data?.message || err?.message || 'Chargement impossible'
  } finally {
    loading.value = false
  }
}

const onSubmit = async () => {
  error.value = ''
  pending.value = true

  try {
    const payload = buildPayload()
    await updateEquipment(route.params.id, payload)

    if (imageFile.value) {
      await uploadImage(route.params.id, imageFile.value)
    }

    await navigateTo('/manager/dashboard')
  } catch (err) {
    error.value = err?.data?.message || err?.message || 'Mise a jour impossible'
  } finally {
    pending.value = false
  }
}

onMounted(loadEquipment)
</script>

<template>
  <section class="mx-auto max-w-4xl space-y-6">
    <div class="flex items-center justify-between">
      <div>
        <h1 class="text-2xl font-semibold">Modifier equipement</h1>
        <p class="text-sm text-slate-400">Mettez a jour les informations.</p>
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

    <div v-if="loading" class="rounded-2xl border border-slate-800 bg-slate-900/60 p-8 text-slate-400">
      Chargement...
    </div>

    <form
      v-else
      class="space-y-6 rounded-3xl border border-slate-800 bg-slate-900/60 p-8"
      @submit.prevent="onSubmit"
    >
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
            <span>Mettre a jour</span>
            <input
              type="file"
              accept="image/png,image/jpeg"
              class="hidden"
              @change="onFileChange"
            />
          </label>
          <div v-if="imagePreview" class="h-20 w-20 overflow-hidden rounded-2xl border border-slate-800">
            <img
              :src="imagePreview"
              :alt="form.name || 'Equipement'"
              class="h-full w-full object-cover"
              @error="imagePreview = ''"
            />
          </div>
        </div>
      </div>

      <button
        type="submit"
        :disabled="pending"
        class="w-full rounded-2xl bg-cyan-400 px-6 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-300 disabled:cursor-not-allowed disabled:opacity-70"
      >
        {{ pending ? 'Mise a jour...' : 'Enregistrer' }}
      </button>
    </form>
   </section>
 </template>
