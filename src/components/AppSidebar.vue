<template>
  <div class="app-sidebar">
    <div class="nav-section">
      <p class="nav-label">Menu</p>
      <nav-item to="/" icon="mdi-view-dashboard-outline" label="Dashboard" />
      <nav-item to="/employees" icon="mdi-account-group-outline" label="Employees" />
      <nav-item to="/department" icon="mdi-domain" label="Departments" />
      <nav-item to="/users" v-if="isAdmin" icon="mdi-account-cog-outline" label="Users" />
      <nav-item to="/reports" icon="mdi-chart-bar" label="Reports" />
    </div>
  </div>
</template>

<script setup>
  import NavItem from './NavItem.vue'
  import { useAuthStore } from '@/stores/auth'
  import { storeToRefs } from 'pinia'

  const authStore = useAuthStore()
  const { isAdmin } = storeToRefs(authStore)
</script>

<style scoped>
  .app-sidebar {
    position: fixed;
    top: var(--header-height);
    left: 0;
    bottom: var(--footer-height);
    width: var(--sidebar-width);
    background: white;
    border-right: 1px solid var(--border);
    z-index: 900;
    overflow-y: auto;
  }

  .nav-section {
    padding: 16px 10px 10px;
  }

  .nav-label {
    font-size: 0.65rem;
    font-weight: 600;
    color: var(--text-muted);
    text-transform: uppercase;
    letter-spacing: 0.8px;
    padding: 0 8px;
    margin: 0 0 6px;
  }
</style>