<template>
  <div class="page-container">

    <!-- Page Header -->
    <div class="page-header">
      <div>
        <h1 class="page-title">Users</h1>
        <p class="page-subtitle">Manage system user accounts</p>
      </div>
      <v-btn
        color="primary"
        prepend-icon="mdi-plus"
        @click="openAddDialog"
        size="small"
        style="font-family: 'Plus Jakarta Sans', sans-serif; font-weight: 600; font-size: 0.8rem;"
      >
        Add User
      </v-btn>
    </div>

    <!-- Filter Bar -->
    <div class="filter-bar">
      <v-text-field
        v-model="search"
        placeholder="Search by username..."
        prepend-inner-icon="mdi-magnify"
        variant="outlined"
        hide-details
        clearable
        density="compact"
        class="filter-search"
        @update:model-value="onSearchChange"
        @click:clear="onSearchClear"
      />
      <v-select
        v-model="roleFilter"
        :items="roleOptions"
        placeholder="All Roles"
        prepend-inner-icon="mdi-shield-account-outline"
        variant="outlined"
        hide-details
        clearable
        density="compact"
        class="filter-select"
        @update:model-value="onFilterChange"
      />
      <v-select
        v-model="statusFilter"
        :items="statusOptions"
        placeholder="All Status"
        prepend-inner-icon="mdi-account-filter-outline"
        variant="outlined"
        hide-details
        clearable
        density="compact"
        class="filter-select"
      />
    </div>

    <!-- Table Card -->
    <div class="table-card">
      <div class="table-meta">
        <span class="table-count">
          {{ filteredUsers.length }} user{{ filteredUsers.length !== 1 ? 's' : '' }} found
        </span>
      </div>

      <v-progress-linear :active="loading" indeterminate color="primary" height="2" />

      <v-table class="sys-table">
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
            <td colspan="5" class="empty-row">No users found.</td>
          </tr>
          <tr
            v-for="user in filteredUsers"
            :key="user.id"
            :class="{ 'inactive-row': !user.active }"
          >
            <td>{{ user.firstName ?? '' }} {{ user.lastName ?? '' }}</td>
            <td>{{ user.username }}</td>
            <td>
              <span
                class="status-badge"
                :style="{
                  background: user.role === 'ADMIN' ? '#EDE9FE' : '#EFF6FF',
                  color: user.role === 'ADMIN' ? '#6D28D9' : '#1D4ED8'
                }"
              >
                {{ user.role }}
              </span>
            </td>
            <td>
              <span class="status-badge" :class="user.active ? 'status-active' : 'status-inactive'">
                {{ user.active ? 'Active' : 'Inactive' }}
              </span>
            </td>
            <td class="text-center" style="white-space: nowrap;">
  <v-btn icon size="x-small" variant="text" @click="openEditDialog(user)" style="color: var(--text-secondary);">
    <v-icon size="16">mdi-pencil-outline</v-icon>
    <v-tooltip activator="parent">Edit</v-tooltip>
  </v-btn>
  <v-btn
    icon size="x-small" variant="text"
    :style="{ color: user.active ? '#B91C1C' : '#15803D' }"
    @click="confirmToggle(user)"
  >
    <v-icon size="16">{{ user.active ? 'mdi-account-off-outline' : 'mdi-account-check-outline' }}</v-icon>
    <v-tooltip activator="parent">{{ user.active ? 'Deactivate' : 'Reactivate' }}</v-tooltip>
  </v-btn>
</td>
          </tr>
        </tbody>
      </v-table>
    </div>

    <!-- ── Add/Edit Dialog ── -->
    <v-dialog v-model="formDialog" max-width="450" persistent>
      <div class="dialog-card">
        <div class="dialog-header">
          <h2 class="dialog-title">{{ isEditing ? 'Update User' : 'Add User' }}</h2>
          <v-btn icon size="small" variant="text" @click="closeFormDialog">
            <v-icon size="18">mdi-close</v-icon>
          </v-btn>
        </div>
        <div class="dialog-body">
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
              <v-col cols="12" v-if="!isEditing">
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
        </div>
        <div class="dialog-footer">
          <v-btn variant="text" size="small" @click="closeFormDialog" style="font-size: 0.8rem;">Cancel</v-btn>
          <v-btn
            color="primary"
            size="small"
            :loading="saving"
            :disabled="!formValid"
            @click="saveUser"
            style="font-size: 0.8rem; font-weight: 600; color: white;"
          >
            {{ isEditing ? 'Update' : 'Add User' }}
          </v-btn>
        </div>
      </div>
    </v-dialog>

    <!-- ── Toggle Status Confirm Dialog ── -->
<v-dialog v-model="toggleDialog" max-width="400">
  <div class="dialog-card" v-if="selectedUser">
    <div class="dialog-header">
      <h2 class="dialog-title">Confirm Action</h2>
      <v-btn icon size="small" variant="text" @click="toggleDialog = false">
        <v-icon size="18">mdi-close</v-icon>
      </v-btn>
    </div>
    <div class="dialog-body">
      <p class="dialog-text">
        Are you sure you want to
        <strong>{{ selectedUser.active ? 'deactivate' : 'reactivate' }}</strong>{{ ' ' }}
        <strong>{{ selectedUser.username }}</strong>?
        {{ selectedUser.active
          ? 'This will prevent them from accessing the system.'
          : 'This will restore their access to the system.' }}
      </p>
    </div>
    <div class="dialog-footer">
      <v-btn variant="text" size="small" @click="toggleDialog = false" style="font-size: 0.8rem;">Cancel</v-btn>
      <v-btn
        :color="selectedUser.active ? 'error' : 'success'"
        size="small"
        :loading="toggling"
        @click="toggleStatus"
        style="font-size: 0.8rem; font-weight: 600; color: white;"
      >
        {{ selectedUser.active ? 'Deactivate' : 'Reactivate' }}
      </v-btn>
    </div>
  </div>
</v-dialog>

    <!-- Snackbar -->
    <v-snackbar v-model="snackbar.show" :color="snackbar.color" timeout="3000" location="bottom right">
      <v-icon start>{{ snackbar.color === 'error' ? 'mdi-alert-circle' : 'mdi-check-circle' }}</v-icon>
      {{ snackbar.message }}
    </v-snackbar>

  </div>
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
const toggling      = ref(false)
const toggleDialog  = ref(false)
const isEditing    = ref(false)
const selectedUser = ref(null)

const userForm  = ref(null)
const formValid = ref(false)

const form = reactive({
  firstName: '',
  lastName:  '',
  username:  '',
  password:  '',
  role:      '',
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
  v => /^[a-zA-Z0-9_.]{3,30}$/.test(v) || 'Letters, numbers, underscores, dots only (3–30 chars)',
]

function restrictNameInput(event) {
  const char = String.fromCharCode(event.charCode)
  if (!/[a-zA-ZÀ-ÿ' \-]/.test(char)) event.preventDefault()
}

function restrictUsernameInput(event) {
  const char = String.fromCharCode(event.charCode)
  if (!/[a-zA-Z0-9_.]/.test(char)) event.preventDefault()
}

// ── Computed filter ──
const filteredUsers = computed(() => {
  return users.value.filter(user => {
    if (statusFilter.value === 'Active'   && !user.active) return false
    if (statusFilter.value === 'Inactive' &&  user.active) return false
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
    if (search.value)    params.append('username', search.value)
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

function onSearchClear() {
  search.value = ''
  fetchUsers()
}

function onFilterChange() {
  fetchUsers()
}

// ── Dialogs ──
function openAddDialog() {
  isEditing.value    = false
  showPassword.value = false
  resetForm()
  formDialog.value   = true
}

function openEditDialog(user) {
  isEditing.value    = true
  selectedUser.value = user
  form.firstName     = user.firstName || ''
  form.lastName      = user.lastName  || ''
  form.username      = user.username
  form.password      = ''
  form.role          = user.role
  showPassword.value = false
  formDialog.value   = true
}

function closeFormDialog() {
  formDialog.value = false
  resetForm()
}

function confirmToggle(user) {
  selectedUser.value = user
  toggleDialog.value = true
}

async function toggleStatus() {
  toggling.value = true
  try {
    if (selectedUser.value.active) {
      await api.delete(`/users/${selectedUser.value.id}`, true)
      showSnackbar('User deactivated successfully.')
    } else {
      await api.patch(`/users/${selectedUser.value.id}/activate`, null, true)
      showSnackbar('User reactivated successfully.')
    }
    toggleDialog.value = false
    fetchUsers()
  } catch (err) {
    showSnackbar(err.message || 'Failed to update user status.', 'error')
  } finally {
    toggling.value = false
  }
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
    showSnackbar('User deactivated successfully.')
    deleteDialog.value = false
    fetchUsers()
  } catch (err) {
    showSnackbar(err.message || 'Failed to deactivate user.', 'error')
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
.inactive-row td { opacity: 0.4; }
</style>