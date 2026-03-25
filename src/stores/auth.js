import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export const useAuthStore = defineStore('auth', () => {

  const token = ref(localStorage.getItem('token') || null)
  const role = ref(localStorage.getItem('role') || null)

  const isLoggedIn = computed(() => !!token.value)
  const isAdmin = computed(() => role.value === 'ADMIN')

  function loginUser(newToken, newRole) {
    token.value = newToken
    role.value  = newRole
    localStorage.setItem('token', newToken)
    localStorage.setItem('role', newRole)
  }

  function logoutUser() {
    token.value = null
    role.value = null
    localStorage.removeItem('token')
    localStorage.removeItem('role')
    localStorage.removeItem('username')
  }

  return { token, role, isLoggedIn, isAdmin, loginUser, logoutUser }
})