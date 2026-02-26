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
    <template #header>Planifier maintenance</template>
    <p>Creer, modifier et suivre les maintenances (a brancher).</p>
  </UCard>
</template>
