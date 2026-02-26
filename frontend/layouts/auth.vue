<template>
  <div class="auth-layout">
    <div class="glow" />
    <div class="card">
      <slot />
    </div>
  </div>
</template>

<style scoped>
.auth-layout {
  min-height: 100vh;
  display: grid;
  place-items: center;
  padding: 32px 16px;
  position: relative;
}

.glow {
  position: absolute;
  width: 600px;
  height: 600px;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(34, 211, 238, 0.2), transparent 70%);
  top: -120px;
  right: -120px;
  filter: blur(20px);
}

.card {
  width: min(520px, 100%);
}
</style>
