<template>
  <v-app>
    <AppHeader v-if="showHeader" />
    <v-main>
      <router-view />
    </v-main>
    <AppFooter v-if="showHeader" />
  </v-app>
</template>

<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import AppHeader from '@/components/AppHeader.vue'
import AppFooter from '@/components/AppFooter.vue'

const route = useRoute()

// List routes where header/footer should be hidden
const hiddenRoutes = ['/login', '/register']
const showHeader = computed(() => !hiddenRoutes.includes(route.path))
</script>