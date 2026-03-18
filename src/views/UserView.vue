<template>
  <v-container class="py-8">

    <div class="mb-6">
      <h1 class="text-h5 font-weight-bold">Users</h1>
    </div>

    <!-- Search & Filter -->
    <v-row class="mb-4" align="center">
      <v-col cols="12" sm="6">
        <v-text-field
          v-model="search"
          placeholder="Search by username..."
          prepend-inner-icon="mdi-magnify"
          variant="outlined"
          hide-details
          clearable
          density="compact"
          @update:model-value="onSearchChange"
        />
      </v-col>
      <v-col cols="12" sm="3">
        <v-select
          v-model="roleFilter"
          :items="roleOptions"
          placeholder="All Roles"
          prepend-inner-icon="mdi-filter-outline"
          variant="outlined"
          hide-details
          clearable
          density="compact"
          @update:model-value="onFilterChange"
        />
      </v-col>
      <v-col cols="12" sm="3">
        <v-select
          v-model="statusFilter"
          :items="statusOptions"
          placeholder="All Status"
          prepend-inner-icon="mdi-filter-outline"
          variant="outlined"
          hide-details
          clearable
          density="compact"
        />
      </v-col>
    </v-row>

    <v-row class="mb-3" align="center">
      <v-col>
        <p class="text-body-2 text-medium-emphasis">
          {{ filteredUsers.length }} user{{ filteredUsers.length !== 1 ? 's' : '' }} found
        </p>
      </v-col>
      <v-col class="d-flex justify-end">
        <v-btn color="primary" prepend-icon="mdi-plus" @click="openAddDialog">
          Add User
        </v-btn>
      </v-col>
    </v-row>

    <!-- Table -->
    <v-card elevation="1">
      <v-progress-linear :active="loading" indeterminate color="primary" />
      <v-table>
        <thead>
          <tr>
            <th>Name</th>
            <th>Username</th>
            <th>Role</th>
            <th>Status</th>
            <th class="text-center">Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr v-if="filteredUsers.length === 0 && !loading">
            <td colspan="5" class="text-center text-medium-emphasis py-6">No users found.</td>
          </tr>
          <tr v-for="user in filteredUsers" :key="user.id" :class="{ 'inactive-row': !user.active }">
            <td>{{ user.firstName ?? '' }} {{ user.lastName ?? '' }}</td>
            <td>{{ user.username }}</td>
            <td>
              <v-chip :color="user.role === 'ADMIN' ? 'purple' : 'blue'" size="small" variant="tonal">
                {{ user.role }}
              </v-chip>
            </td>
            <td>
              <v-chip :color="user.active ? 'success' : 'error'" size="small">
                {{ user.active ? 'Active' : 'Inactive' }}
              </v-chip>
            </td>
            <td class="text-center">
              <v-btn icon size="small" variant="text" @click="openEditDialog(user)">
                <v-icon>mdi-pencil-outline</v-icon>
                <v-tooltip activator="parent">Edit</v-tooltip>
              </v-btn>
              <v-btn icon size="small" variant="text" color="error" @click="confirmDelete(user)">
                <v-icon>mdi-trash-can-outline</v-icon>
                <v-tooltip activator="parent">Delete</v-tooltip>
              </v-btn>
            </td>
          </tr>
        </tbody>
      </v-table>
    </v-card>

    <!-- ── Add/Edit Dialog ── -->
    <v-dialog v-model="formDialog" max-width="450" persistent>
      <v-card class="pa-6">
        <h2 class="text-h6 font-weight-bold mb-4">{{ isEditing ? 'Update User' : 'Add User' }}</h2>
        <v-divider class="mb-4" />
        <v-form ref="userForm" v-model="formValid">
          <v-row dense>
            <v-col cols="6">
              <v-text-field
                v-model="form.firstName"
                label="First Name"
                variant="outlined"
                density="comfortable"
                hide-details="auto"
                class="mb-3"
                @keypress="restrictNameInput"
                :rules="nameRules"
              />
            </v-col>
            <v-col cols="6">
              <v-text-field
                v-model="form.lastName"
                label="Last Name"
                variant="outlined"
                density="comfortable"
                hide-details="auto"
                class="mb-3"
                @keypress="restrictNameInput"
                :rules="nameRules"
              />
            </v-col>
            <v-col cols="12">
              <v-text-field
                v-model="form.username"
                label="Username"
                variant="outlined"
                density="comfortable"
                hide-details="auto"
                class="mb-3"
                @keypress="restrictUsernameInput"
                :rules="usernameRules"
              />
            </v-col>
            <v-col cols="12">
              <v-text-field
                v-model="form.password"
                label="Password"
                :type="showPassword ? 'text' : 'password'"
                variant="outlined"
                density="comfortable"
                hide-details="auto"
                class="mb-3"
                :append-inner-icon="showPassword ? 'mdi-eye-off' : 'mdi-eye'"
                @click:append-inner="showPassword = !showPassword"
                :rules="isEditing ? [] : [v => !!v || 'Required', v => v.length >= 8 || 'Min 8 characters']"
                :placeholder="isEditing ? 'Leave blank to keep current password' : ''"
              />
            </v-col>
            <v-col cols="12">
              <v-select
                v-model="form.role"
                :items="roleOptions"
                label="Role"
                variant="outlined"
                density="comfortable"
                hide-details="auto"
                class="mb-3"
                :rules="[v => !!v || 'Required']"
              />
            </v-col>
          </v-row>
        </v-form>
        <div class="d-flex ga-3 justify-end mt-2">
          <v-btn variant="text" @click="closeFormDialog">Cancel</v-btn>
          <v-btn color="primary" :loading="saving" @click="saveUser">
            {{ isEditing ? 'Update' : 'Add' }}
          </v-btn>
        </div>
      </v-card>
    </v-dialog>

    <!-- ── Delete Confirm Dialog ── -->
    <v-dialog v-model="deleteDialog" max-width="400">
      <v-card v-if="selectedUser" class="pa-6">
        <h2 class="text-h6 font-weight-bold mb-2">Delete User</h2>
        <p class="text-medium-emphasis mb-6">
          Are you sure you want to delete <strong>{{ selectedUser.username }}</strong>? This cannot be undone.
        </p>
        <div class="d-flex ga-3 justify-end">
          <v-btn variant="text" @click="deleteDialog = false">Cancel</v-btn>
          <v-btn color="error" :loading="deleting" @click="deleteUser">Delete</v-btn>
        </div>
      </v-card>
    </v-dialog>

    <!-- Snackbar -->
    <v-snackbar v-model="snackbar.show" :color="snackbar.color" timeout="3000" location="bottom right">
      <v-icon start>{{ snackbar.color === 'error' ? 'mdi-alert-circle' : 'mdi-check-circle' }}</v-icon>
      {{ snackbar.message }}
    </v-snackbar>

  </v-container>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { api } from '@/services/api'

// ── State ──
const users         = ref([])
const loading       = ref(false)
const saving        = ref(false)
const deleting      = ref(false)
const search        = ref('')
const roleFilter    = ref(null)
const statusFilter  = ref(null)
const showPassword  = ref(false)
const roleOptions   = ['ADMIN', 'USER']
const statusOptions = ['Active', 'Inactive']

let searchTimeout = null

const formDialog   = ref(false)
const deleteDialog = ref(false)
const isEditing    = ref(false)
const selectedUser = ref(null)

const userForm  = ref(null)
const formValid = ref(false)

const form = reactive({
  firstName: '',
  lastName: '',
  username: '',
  password: '',
  role: '',
})

const snackbar = reactive({ show: false, message: '', color: 'success' })

// ── Validation ──
const nameRules = [
  v => !!v || 'Required',
  v => /[a-zA-ZÀ-ÿ]/.test(v) || 'Must contain at least 1 letter',
  v => /^[a-zA-ZÀ-ÿ' \-]{2,50}$/.test(v) || 'Only letters, spaces, hyphens, apostrophes (2–50 chars)',
]

const usernameRules = [
  v => !!v || 'Required',
  v => /^[a-zA-Z0-9_.]{3,30}$/.test(v) || 'Letters, numbers, underscores, dots only (3–30 chars, no spaces)',
]

function restrictNameInput(event) {
  const char = String.fromCharCode(event.charCode)
  if (!/[a-zA-ZÀ-ÿ' \-]/.test(char)) {
    event.preventDefault()
  }
}

function restrictUsernameInput(event) {
  const char = String.fromCharCode(event.charCode)
  if (!/[a-zA-Z0-9_.]/.test(char)) {
    event.preventDefault()
  }
}

// ── Computed filter ──
const filteredUsers = computed(() => {
  return users.value.filter(user => {
    if (statusFilter.value === 'Active' && !user.active) return false
    if (statusFilter.value === 'Inactive' && user.active) return false
    return true
  })
})

// ── Lifecycle ──
onMounted(() => fetchUsers())

// ── Fetch ──
async function fetchUsers() {
  loading.value = true
  try {
    const params = new URLSearchParams()
    if (search.value) params.append('username', search.value)
    if (roleFilter.value) params.append('role', roleFilter.value)
    users.value = await api.get(`/users/search-filter?${params.toString()}`, true)
  } catch (err) {
    showSnackbar(err.message || 'Failed to load users.', 'error')
  } finally {
    loading.value = false
  }
}

function onSearchChange() {
  clearTimeout(searchTimeout)
  searchTimeout = setTimeout(() => fetchUsers(), 400)
}

function onFilterChange() {
  fetchUsers()
}

// ── Dialogs ──
function openAddDialog() {
  isEditing.value = false
  resetForm()
  showPassword.value = false
  formDialog.value = true
}

function openEditDialog(user) {
  isEditing.value = true
  selectedUser.value = user
  form.firstName = user.firstName || ''
  form.lastName  = user.lastName  || ''
  form.username  = user.username
  form.password  = ''
  form.role      = user.role
  showPassword.value = false
  formDialog.value = true
}

function closeFormDialog() {
  formDialog.value = false
  resetForm()
}

function confirmDelete(user) {
  selectedUser.value = user
  deleteDialog.value = true
}

// ── Save ──
async function saveUser() {
  const { valid } = await userForm.value.validate()
  if (!valid) return

  saving.value = true
  try {
    const payload = { ...form }
    if (isEditing.value && !payload.password) delete payload.password

    if (isEditing.value) {
      await api.put(`/users/${selectedUser.value.id}`, payload, true)
      showSnackbar('User updated successfully.')
    } else {
      await api.post('/users', payload, true)
      showSnackbar('User added successfully.')
    }
    formDialog.value = false
    fetchUsers()
  } catch (err) {
    showSnackbar(err.message || 'Failed to save user.', 'error')
  } finally {
    saving.value = false
  }
}

async function deleteUser() {
  deleting.value = true
  try {
    await api.delete(`/users/${selectedUser.value.id}`, true)
    showSnackbar('User deleted successfully.')
    deleteDialog.value = false
    fetchUsers()
  } catch (err) {
    showSnackbar(err.message || 'Failed to delete user.', 'error')
  } finally {
    deleting.value = false
  }
}

// ── Helpers ──
function resetForm() {
  form.firstName = ''
  form.lastName  = ''
  form.username  = ''
  form.password  = ''
  form.role      = ''
  userForm.value?.reset()
}

function showSnackbar(message, color = 'success') {
  snackbar.message = message
  snackbar.color   = color
  snackbar.show    = true
}
</script>

<style scoped>
.inactive-row {
  opacity: 0.4;
}
</style>