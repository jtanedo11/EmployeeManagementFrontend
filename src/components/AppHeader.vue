<template>
  <v-app-bar color="primary" elevation="2" height="64">
    <v-container class="d-flex align-center">

      <span class="text-white font-weight-bold">Employee Management</span>

      <v-spacer />

      <!-- Desktop Nav -->
      <div class="d-none d-md-flex align-center ga-2">
        <v-btn variant="text" color="white" to="/">
          <v-icon start>mdi-view-dashboard</v-icon>
          Dashboard
        </v-btn>

        <v-btn variant="text" color="white" to="employees">
          <v-icon start>mdi-account-group</v-icon>
          Employees
        </v-btn>

        <v-btn variant="text" color="white" to="department">
          <v-icon start>mdi-domain</v-icon>
          Department
        </v-btn>

        <v-btn variant="text" color="white" to="reports">
          <v-icon start>mdi-chart-bar</v-icon>
          Reports
        </v-btn>
        
        <v-btn variant="text" color="white" to="users">
          <v-icon start>mdi-account-cog</v-icon>
          Users
        </v-btn>

        <v-btn variant="text" color="white" @click="handleLogout">
          <v-icon start>mdi-logout</v-icon>
          Logout
        </v-btn>
      </div>

      <!-- Mobile Hamburger -->
      <v-app-bar-nav-icon
        color="white"
        class="d-flex d-md-none"
        @click="drawer = !drawer"
      />

    </v-container>
  </v-app-bar>

  <!-- Mobile Drawer -->
  <v-navigation-drawer v-model="drawer" location="right" temporary>
    <v-list nav>
      <v-list-item to="/employees" prepend-icon="mdi-account-group" title="Employees" @click="drawer = false" />
      <v-list-item to="/department" prepend-icon="mdi-domain" title="Department" @click="drawer = false" />
      <v-list-item to="/users" prepend-icon="mdi-account-cog" title="Users" @click="drawer = false" />
      <v-list-item to="/reports" prepend-icon="mdi-chart-bar" title="Reports" @click="drawer = false" />

      <v-divider class="my-2" />

      <v-list-item prepend-icon="mdi-logout" title="Logout" @click="handleLogout" />
    </v-list>
  </v-navigation-drawer>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const router    = useRouter()
const authStore = useAuthStore()
const drawer    = ref(false)

function handleLogout() {
  drawer.value = false
  authStore.logoutUser()
  router.push('/login')
}
</script>