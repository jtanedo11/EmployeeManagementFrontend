<template>
  <div class="app-footer">
    <span class="footer-text">© {{ year }} Tañedo Employee Management. Capstone 2.</span>
  </div>
</template>

<script setup>
const year = new Date().getFullYear()
</script>

<style scoped>
.app-footer {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  height: var(--footer-height);
  background: white;
  border-top: 1px solid var(--border);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 900;
}

.footer-text {
  font-size: 0.775rem;
  color: var(--text-muted);
}
</style>