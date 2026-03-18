<template>
  <div class="login-page">
    <div class="login-card">

      <!-- Header -->
      <div class="login-header">
        <h1 class="login-title">Employee Management System</h1>
        <p class="login-subtitle">Sign in to your account</p>
      </div>

      <!-- Form -->
      <v-form ref="loginForm" v-model="valid" @submit.prevent="handleLogin" class="login-form">

        <div class="field-wrapper">
          <label class="field-label">Username</label>
          <v-text-field
            v-model="form.username"
            placeholder="Enter your username"
            :rules="[v => !!v || 'Username is required']"
            variant="outlined"
            density="comfortable"
            bg-color="white"
            color="#2563EB"
            autocomplete="username"
          />
        </div>

        <div class="field-wrapper">
          <label class="field-label">Password</label>
          <v-text-field
            v-model="form.password"
            placeholder="Enter your password"
            :type="showPassword ? 'text' : 'password'"
            :rules="[v => !!v || 'Password is required']"
            variant="outlined"
            density="comfortable"
            bg-color="white"
            color="#2563EB"
            autocomplete="current-password"
            :append-inner-icon="showPassword ? 'mdi-eye-off-outline' : 'mdi-eye-outline'"
            @click:append-inner="showPassword = !showPassword"
            class="no-native-eye"
          />
        </div>

        <v-alert
          v-if="errorMessage"
          type="error"
          variant="tonal"
          density="compact"
          rounded="lg"
        >
          {{ errorMessage }}
        </v-alert>

        <v-btn
          type="submit"
          block
          :loading="loading"
          :disabled="!valid || loading"
          class="login-btn"
          elevation="0"
        >
          Sign In
        </v-btn>

      </v-form>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { login } from '@/services/authService'
import { useAuthStore } from '@/stores/auth'

const router    = useRouter()
const authStore = useAuthStore()

const loginForm    = ref(null)
const valid        = ref(false)
const loading      = ref(false)
const showPassword = ref(false)
const errorMessage = ref('')

const form = reactive({ username: '', password: '' })

async function handleLogin() {
  const { valid: isValid } = await loginForm.value.validate()
  if (!isValid) return

  loading.value = true
  errorMessage.value = ''

  try {
    const data = await login(form)
    authStore.loginUser(data.token, data.role)
    localStorage.setItem('username', form.username)
    router.push('/')
  } catch (err) {
    errorMessage.value = err.message || 'Invalid username or password.'
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.login-page {
  min-height: 100vh;
  background: #F1F5F9;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
}

.login-card {
  width: 100%;
  max-width: 400px;
  background: white;
  border: 1px solid #E2E8F0;
  border-radius: 14px;
  padding: 40px 36px;
  box-shadow: 0 4px 24px rgba(0,0,0,0.06);
}

.login-header {
  text-align: center;
  margin-bottom: 32px;
}

.login-logo {
  width: 44px;
  height: 44px;
  background: #2563EB;
  border-radius: 11px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 14px;
}

.login-title {
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-size: 1.4rem;
  font-weight: 800;
  color: #0F172A;
  letter-spacing: -0.5px;
  margin: 0 0 6px;
}

.login-subtitle {
  font-size: 0.875rem;
  color: #64748B;
  margin: 0;
}

.login-form {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.field-wrapper {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.field-label {
  font-size: 0.8rem;
  font-weight: 600;
  color: #374151;
}

/* Hide browser native password reveal button */
:deep(.no-native-eye input::-ms-reveal),
:deep(.no-native-eye input::-webkit-credentials-auto-fill-button) {
  display: none !important;
}

:deep(.no-native-eye input[type='password']::-webkit-textfield-decoration-container) {
  display: none !important;
}

.login-btn {
  background: #2563EB !important;
  color: white !important;
  font-family: 'Plus Jakarta Sans', sans-serif !important;
  font-weight: 600 !important;
  font-size: 0.9rem !important;
  border-radius: 8px !important;
  height: 44px !important;
  text-transform: none !important;
  letter-spacing: 0 !important;
}

.login-btn:hover:not(:disabled) {
  background: #1D4ED8 !important;
}
</style>