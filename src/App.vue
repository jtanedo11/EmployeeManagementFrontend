<template>
  <v-app>
    <template v-if="showLayout">
      <AppHeader />
      <AppSidebar />
      <v-main class="main-content">
        <router-view v-slot="{ Component }">
          <transition name="fade" mode="out-in">
            <component :is="Component" />
          </transition>
        </router-view>
      </v-main>
      <AppFooter />
    </template>
    <template v-else>
      <v-main>
        <router-view />
      </v-main>
    </template>
  </v-app>
</template>

<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import AppHeader from '@/components/AppHeader.vue'
import AppSidebar from '@/components/AppSidebar.vue'
import AppFooter from '@/components/AppFooter.vue'

const route = useRoute()
const hiddenRoutes = ['/login', '/register']
const showLayout = computed(() => !hiddenRoutes.includes(route.path))
</script>

<style>
@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=DM+Sans:wght@400;500&display=swap');

:root {
  --blue-primary:   #2563EB;
  --blue-hover:     #1D4ED8;
  --blue-light:     #EFF6FF;
  --surface:        #FFFFFF;
  --surface-2:      #F8FAFC;
  --border:         #E2E8F0;
  --text-primary:   #0F172A;
  --text-secondary: #64748B;
  --text-muted:     #94A3B8;
  --sidebar-width:  220px;
  --header-height:  56px;
  --footer-height:  48px;
}

* { box-sizing: border-box; }

body {
  font-family: 'DM Sans', sans-serif;
  background: var(--surface-2);
  color: var(--text-primary);
}

h1, h2, h3, h4, h5 {
  font-family: 'Plus Jakarta Sans', sans-serif;
}

.main-content {
  margin-left: var(--sidebar-width) !important;
  padding-top: var(--header-height) !important;
  padding-bottom: var(--footer-height) !important;
  min-height: 100vh;
  background: var(--surface-2) !important;
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.15s ease;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

/* ── Shared page styles ── */
.page-container {
  padding: 28px 32px;
}

.page-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 24px;
}

.page-title {
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-size: 1.25rem;
  font-weight: 700;
  color: var(--text-primary);
  letter-spacing: -0.3px;
  margin: 0;
}

.page-subtitle {
  font-size: 0.825rem;
  color: var(--text-secondary);
  margin: 2px 0 0;
}

/* ── Shared table styles ── */
.table-card {
  background: white;
  border: 1px solid var(--border);
  border-radius: 10px;
  overflow: hidden;
}

.table-meta {
  padding: 14px 20px 0;
}

.table-count {
  font-size: 0.8rem;
  color: var(--text-secondary);
  font-weight: 500;
}

.sys-table thead tr th {
  font-family: 'Plus Jakarta Sans', sans-serif !important;
  font-size: 0.72rem !important;
  font-weight: 600 !important;
  color: var(--text-secondary) !important;
  text-transform: uppercase !important;
  letter-spacing: 0.5px !important;
  background: var(--surface-2) !important;
  border-bottom: 1px solid var(--border) !important;
  padding: 10px 16px !important;
}

.sys-table tbody tr td {
  font-size: 0.875rem !important;
  color: var(--text-primary) !important;
  padding: 10px 16px !important;
  border-bottom: 1px solid #F1F5F9 !important;
}

.sys-table tbody tr:hover td { background: var(--surface-2); }
.sys-table tbody tr:last-child td { border-bottom: none !important; }
.inactive-row td { opacity: 0.4; }
.empty-row { text-align: center; color: var(--text-muted); padding: 40px !important; }
.mono { font-family: 'Courier New', monospace; font-size: 0.8rem !important; }

/* ── Status badges ── */
.status-badge {
  display: inline-flex;
  align-items: center;
  padding: 3px 10px;
  border-radius: 20px;
  font-size: 0.72rem;
  font-weight: 600;
  letter-spacing: 0.3px;
}
.status-active   { background: #DCFCE7; color: #15803D; }
.status-inactive { background: #FEE2E2; color: #B91C1C; }

/* ── Dialog styles ── */
.dialog-card {
  background: white;
  border-radius: 12px;
  overflow: hidden;
  border: 1px solid var(--border);
}
.dialog-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20px 24px 16px;
  border-bottom: 1px solid #F1F5F9;
}
.dialog-title {
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-size: 1rem;
  font-weight: 700;
  color: var(--text-primary);
  margin: 0;
}
.dialog-body   { padding: 20px 24px; }
.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  padding: 16px 24px;
  border-top: 1px solid #F1F5F9;
  background: var(--surface-2);
}
.dialog-text { font-size: 0.875rem; color: #374151; line-height: 1.6; }

/* ── Detail grid (view dialog) ── */
.detail-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}
.detail-label {
  font-size: 0.7rem;
  color: var(--text-muted);
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  margin: 0 0 3px;
}
.detail-value {
  font-size: 0.875rem;
  color: var(--text-primary);
  font-weight: 500;
  margin: 0;
}

/* ── Filter bar ── */
.filter-bar {
  display: flex;
  gap: 12px;
  margin-bottom: 16px;
  flex-wrap: wrap;
}
.filter-search { flex: 2; min-width: 250px; }
.filter-select { width: 150px; }

/* ── Table pagination ── */
.table-pagination {
  display: flex;
  justify-content: center;
  padding: 12px;
  border-top: 1px solid #F1F5F9;
}
</style>