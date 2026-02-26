<template>
  <div class="unauthorized">
    <h1>Acces refuse</h1>
    <p>Vous n'avez pas les droits pour acceder a cette page.</p>
    <UButton to="/" color="primary">Retour a l'accueil</UButton>
  </div>
</template>

<style scoped>
.unauthorized {
  min-height: 70vh;
  display: grid;
  place-items: center;
  text-align: center;
  gap: 16px;
}
</style>
