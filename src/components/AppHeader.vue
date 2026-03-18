<template>
  <div class="app-header">
    <div class="header-left">
      <span class="header-title">Employee Management</span>
    </div>

    <div class="header-right">
      <span class="header-user">{{ username }}</span>
      <v-divider vertical class="mx-3" style="border-color: rgba(255,255,255,0.15); height: 20px;" />
      <button class="logout-btn" @click="handleLogout">
        <v-icon size="15">mdi-logout</v-icon>
        <span>Logout</span>
      </button>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const router    = useRouter()
const authStore = useAuthStore()

const username = computed(() => localStorage.getItem('username') || 'Admin')

function handleLogout() {
  authStore.logoutUser()
  router.push('/login')
}
</script>

<style scoped>
.app-header {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  height: var(--header-height);
  background: #0F172A;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 20px;
  z-index: 1000;
  border-bottom: 1px solid #1E293B;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 10px;
}

.header-logo {
  width: 28px;
  height: 28px;
  background: #2563EB;
  border-radius: 7px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.header-title {
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-size: 0.95rem;
  font-weight: 700;
  color: white;
  letter-spacing: -0.2px;
}

.header-right {
  display: flex;
  align-items: center;
}

.header-user {
  font-size: 0.825rem;
  color: #94A3B8;
  font-weight: 500;
}

.logout-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  background: none;
  border: none;
  color: #94A3B8;
  font-size: 0.825rem;
  font-family: 'DM Sans', sans-serif;
  font-weight: 500;
  cursor: pointer;
  padding: 6px 10px;
  border-radius: 6px;
  transition: background 0.15s, color 0.15s;
}

.logout-btn:hover {
  background: #1E293B;
  color: #E2E8F0;
}
</style>