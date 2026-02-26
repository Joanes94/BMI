<script setup>
import { ROLES } from '~/utils/roles'

definePageMeta({
  layout: 'manager',
  middleware: ['auth', 'role'],
  requiredRole: ROLES.GESTIONNAIRE
})
</script>

<template>
  <UCard>
    <template #header>Historique pannes</template>
    <p>Suivi des pannes et resolutions (a brancher).</p>
  </UCard>
</template>
