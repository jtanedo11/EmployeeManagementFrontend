<template>
  <v-container fluid class="fill-height pa-0 ma-0">
    <v-row class="fill-height ma-0" align="center" justify="center">
      <v-col cols="12" sm="8" md="4">
        <v-card elevation="2" rounded="lg">
          <v-card-title class="text-h5 pa-6 pb-2">Employee Management</v-card-title>
          <v-card-subtitle class="px-6">Sign in to your account</v-card-subtitle>

          <v-card-text class="pa-6">
            <v-form ref="loginForm" v-model="valid" @submit.prevent="handleLogin">

              <v-text-field
                v-model="form.username"
                label="Username"
                :rules="[v => !!v || 'Username is required']"
                variant="outlined"
                density="comfortable"
                class="mb-3"
                autocomplete="username"
              />

              <v-text-field
                v-model="form.password"
                label="Password"
                :type="showPassword ? 'text' : 'password'"
                :rules="[v => !!v || 'Password is required']"
                variant="outlined"
                density="comfortable"
                :append-inner-icon="showPassword ? 'mdi-eye-off' : 'mdi-eye'"
                @click:append-inner="showPassword = !showPassword"
                autocomplete="current-password"
              />

              <v-alert
                v-if="errorMessage"
                type="error"
                variant="tonal"
                density="compact"
                class="mt-3"
              >
                {{ errorMessage }}
              </v-alert>

              <v-btn
                type="submit"
                color="primary"
                block
                size="large"
                :loading="loading"
                :disabled="!valid || loading"
                class="mt-4"
              >
                Sign In
              </v-btn>

            </v-form>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>
  </v-container>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { login } from '@/services/authService'
import { useAuthStore } from '@/stores/auth'

const router    = useRouter()
const authStore = useAuthStore()

const loginForm = ref(null)
const valid = ref(false)
const loading = ref(false)
const showPassword = ref(false)
const errorMessage = ref('')

const form = reactive({
  username: '',
  password: '',
})

async function handleLogin() {
  const { valid: isValid } = await loginForm.value.validate()
  if (!isValid) return

  loading.value = true
  errorMessage.value = ''

  try {
    const data = await login(form)

    authStore.loginUser(data.token, data.role)

    router.push('/')
  } catch (err) {
    errorMessage.value = err.message || 'Invalid username or password.'
  } finally {
    loading.value = false
  }
}
</script>