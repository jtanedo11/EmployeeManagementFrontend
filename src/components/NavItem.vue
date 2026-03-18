<template>
  <router-link :to="to" class="nav-item" :class="{ active: isActive }">
    <v-icon size="17" class="nav-icon">{{ icon }}</v-icon>
    <span class="nav-label">{{ label }}</span>
  </router-link>
</template>

<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'

const props = defineProps({
  to: String,
  icon: String,
  label: String,
})

const route = useRoute()
const isActive = computed(() => {
  if (props.to === '/') return route.path === '/'
  return route.path.startsWith(props.to)
})
</script>

<style scoped>
.nav-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 10px;
  border-radius: 7px;
  margin-bottom: 2px;
  text-decoration: none;
  color: var(--text-secondary);
  font-size: 0.875rem;
  font-weight: 500;
  transition: background 0.15s, color 0.15s;
}

.nav-item:hover {
  background: var(--surface-2);
  color: var(--text-primary);
}

.nav-item.active {
  background: var(--blue-light);
  color: var(--blue-primary);
}

.nav-item.active .nav-icon {
  color: var(--blue-primary) !important;
}

.nav-icon {
  color: inherit !important;
  flex-shrink: 0;
}

.nav-label {
  font-family: 'DM Sans', sans-serif;
}
</style>