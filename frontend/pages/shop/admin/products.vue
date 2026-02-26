<script setup>
import { ROLES } from '~/utils/roles'

definePageMeta({
  layout: 'shop',
  middleware: ['auth', 'role'],
  requiredRole: ROLES.ADMIN
})

const { categories, fetchCategories } = useShopCategories()
const {
  products,
  loading,
  error,
  fetchProducts,
  createProduct,
  updateProduct,
  deleteProduct,
  uploadImage,
  toProxyImageUrl
} = useShopProducts()

const form = reactive({
  name: '',
  price: '',
  categoryId: '',
  description: '',
  stock: 0,
  status: 'ACTIVE'
})

const editingId = ref('')
const imageFile = ref(null)
const imagePreview = ref('')

const onSubmit = async () => {
  try {
    const payload = {
      ...form,
      price: Number(form.price),
      stock: Number(form.stock)
    }

    let productId = editingId.value

    if (productId) {
      await updateProduct(productId, payload)
    } else {
      const created = await createProduct(payload)
      productId = created?.id
    }

    if (productId && imageFile.value) {
      await uploadImage(productId, imageFile.value)
    }

    editingId.value = ''
    form.name = ''
    form.price = ''
    form.categoryId = ''
    form.description = ''
    form.stock = 0
    form.status = 'ACTIVE'
    await fetchProducts()
  } catch (err) {
    window.alert(err?.data?.message || err?.message || 'Action impossible')
  }
}

const onEdit = (product) => {
  editingId.value = product.id
  form.name = product.name || ''
  form.price = product.price || ''
  form.categoryId = product.categoryId || ''
  form.description = product.description || ''
  imagePreview.value = toProxyImageUrl(product.imageUrl)
  form.stock = product.stock || 0
  form.status = product.status || 'ACTIVE'
}

const onDelete = async (id) => {
  const confirmed = window.confirm('Supprimer ce produit ?')
  if (!confirmed) return

  try {
    await deleteProduct(id)
    await fetchProducts()
  } catch (err) {
    window.alert(err?.data?.message || err?.message || 'Suppression impossible')
  }
}

const onCancel = () => {
  editingId.value = ''
  form.name = ''
  form.price = ''
  form.categoryId = ''
  form.description = ''
  imageFile.value = null
  imagePreview.value = ''
  form.stock = 0
  form.status = 'ACTIVE'
}

const onFileChange = (event) => {
  const file = event.target.files?.[0]
  imageFile.value = file || null
  imagePreview.value = file ? URL.createObjectURL(file) : ''
}

const categoryName = (id) => categories.value.find((cat) => cat.id === id)?.name || 'N/A'

onMounted(async () => {
  await Promise.all([fetchCategories(), fetchProducts()])
})
</script>

<template>
  <section class="space-y-6">
    <div>
      <h1 class="text-2xl font-semibold">Produits</h1>
      <p class="text-sm text-slate-400">Ajouter et gerer les produits.</p>
    </div>

    <form class="space-y-4 rounded-3xl border border-slate-800 bg-slate-900/60 p-6" @submit.prevent="onSubmit">
      <div class="grid gap-4 md:grid-cols-2">
        <div class="space-y-2">
          <label class="block text-xs uppercase tracking-[0.3em] text-slate-400">Nom</label>
          <input
            v-model="form.name"
            type="text"
            class="w-full rounded-2xl border border-slate-800 bg-slate-950/70 px-4 py-3 text-sm outline-none"
            required
          />
        </div>
        <div class="space-y-2">
          <label class="block text-xs uppercase tracking-[0.3em] text-slate-400">Prix</label>
          <input
            v-model="form.price"
            type="number"
            min="0"
            class="w-full rounded-2xl border border-slate-800 bg-slate-950/70 px-4 py-3 text-sm outline-none"
            required
          />
        </div>
      </div>

      <div class="grid gap-4 md:grid-cols-2">
        <div class="space-y-2">
          <label class="block text-xs uppercase tracking-[0.3em] text-slate-400">Categorie</label>
          <select
            v-model="form.categoryId"
            class="w-full rounded-2xl border border-slate-800 bg-slate-950/70 px-4 py-3 text-sm outline-none"
          >
            <option value="">Sans categorie</option>
            <option v-for="cat in categories" :key="cat.id" :value="cat.id">
              {{ cat.name }}
            </option>
          </select>
        </div>
        <div class="space-y-2">
          <label class="block text-xs uppercase tracking-[0.3em] text-slate-400">Stock</label>
          <input
            v-model="form.stock"
            type="number"
            min="0"
            class="w-full rounded-2xl border border-slate-800 bg-slate-950/70 px-4 py-3 text-sm outline-none"
          />
        </div>
      </div>

      <div class="grid gap-4 md:grid-cols-2">
        <div class="space-y-2">
          <label class="block text-xs uppercase tracking-[0.3em] text-slate-400">Image</label>
          <input
            type="file"
            accept="image/png,image/jpeg"
            class="w-full rounded-2xl border border-slate-800 bg-slate-950/70 px-4 py-2 text-sm"
            @change="onFileChange"
          />
          <div v-if="imagePreview" class="mt-2 h-20 w-20 overflow-hidden rounded-xl border border-slate-800">
            <img :src="imagePreview" alt="Apercu" class="h-full w-full object-cover" />
          </div>
        </div>
        <div class="space-y-2">
          <label class="block text-xs uppercase tracking-[0.3em] text-slate-400">Statut</label>
          <select
            v-model="form.status"
            class="w-full rounded-2xl border border-slate-800 bg-slate-950/70 px-4 py-3 text-sm outline-none"
          >
            <option value="ACTIVE">ACTIVE</option>
            <option value="INACTIVE">INACTIVE</option>
          </select>
        </div>
      </div>

      <div class="space-y-2">
        <label class="block text-xs uppercase tracking-[0.3em] text-slate-400">Description</label>
        <textarea
          v-model="form.description"
          rows="3"
          class="w-full rounded-2xl border border-slate-800 bg-slate-950/70 px-4 py-3 text-sm outline-none"
        />
      </div>

      <div class="flex flex-wrap items-center gap-3">
        <button
          type="submit"
          class="rounded-full bg-cyan-400 px-5 py-2 text-sm font-semibold text-slate-950"
        >
          {{ editingId ? 'Mettre a jour' : 'Ajouter' }}
        </button>
        <button
          v-if="editingId"
          type="button"
          class="rounded-full border border-slate-700 px-5 py-2 text-sm"
          @click="onCancel"
        >
          Annuler
        </button>
      </div>
    </form>

    <div
      v-if="error"
      class="rounded-2xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-200"
    >
      {{ error }}
    </div>

    <div class="overflow-hidden rounded-2xl border border-slate-800">
      <table class="w-full text-sm">
        <thead class="bg-slate-900/70 text-left text-xs uppercase tracking-[0.25em] text-slate-400">
          <tr>
            <th class="px-4 py-3">Produit</th>
            <th class="px-4 py-3">Categorie</th>
            <th class="px-4 py-3">Prix</th>
            <th class="px-4 py-3">Statut</th>
            <th class="px-4 py-3">Actions</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-slate-800">
          <tr v-if="loading">
            <td class="px-4 py-4 text-slate-400" colspan="5">Chargement...</td>
          </tr>
          <tr v-else-if="!products.length">
            <td class="px-4 py-4 text-slate-400" colspan="5">Aucun produit.</td>
          </tr>
          <tr v-for="product in products" :key="product.id" class="hover:bg-slate-900/40">
            <td class="px-4 py-4">
              <div class="font-medium text-slate-100">{{ product.name }}</div>
              <div class="text-xs text-slate-400">Stock: {{ product.stock || 0 }}</div>
            </td>
            <td class="px-4 py-4 text-slate-300">{{ categoryName(product.categoryId) }}</td>
            <td class="px-4 py-4 text-slate-300">{{ product.price }} FCFA</td>
            <td class="px-4 py-4 text-slate-300">{{ product.status || 'ACTIVE' }}</td>
            <td class="px-4 py-4">
              <div class="flex items-center gap-2">
                <button
                  type="button"
                  class="rounded-lg border border-slate-700 px-2 py-1 text-xs text-slate-200"
                  @click="onEdit(product)"
                >
                  Modifier
                </button>
                <button
                  type="button"
                  class="rounded-lg border border-rose-500/60 px-2 py-1 text-xs text-rose-200"
                  @click="onDelete(product.id)"
                >
                  Supprimer
                </button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>
</template>
