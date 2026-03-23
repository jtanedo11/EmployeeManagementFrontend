<template>
  <div class="page-container">

    <!-- Page Header -->
    <div class="page-header">
      <div>
        <h1 class="page-title">Departments</h1>
      </div>
      <v-btn
        v-if="isAdmin"
        color="primary"
        prepend-icon="mdi-plus"
        @click="openAddDialog"
        size="small"
        style="font-family: 'Plus Jakarta Sans', sans-serif; font-weight: 600; font-size: 0.8rem;"
      >
        Add Department
      </v-btn>
    </div>

    <!-- Filter Bar -->
    <div class="filter-bar">
      <v-text-field
        v-model="search"
        placeholder="Search by name..."
        prepend-inner-icon="mdi-magnify"
        variant="outlined"
        hide-details
        clearable
        density="compact"
        class="filter-search"
        @update:model-value="onSearchChange"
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
          {{ filteredDepartments.length }} department{{ filteredDepartments.length !== 1 ? 's' : '' }} found
        </span>
      </div>

      <v-progress-linear :active="loading" indeterminate color="primary" height="2" />

      <v-table class="sys-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Name</th>
            <th>Status</th>
            <th v-if="isAdmin" class="text-center">Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr v-if="filteredDepartments.length === 0 && !loading">
            <td colspan="4" class="empty-row">No departments found.</td>
          </tr>
          <tr
            v-for="dept in filteredDepartments"
            :key="dept.id"
            :class="{ 'inactive-row': !dept.active }"
          >
            <td>{{ dept.id }}</td>
            <td>{{ dept.name }}</td>
            <td>
              <span class="status-badge" :class="dept.active ? 'status-active' : 'status-inactive'">
                {{ dept.active ? 'Active' : 'Inactive' }}
              </span>
            </td>
            <td v-if="isAdmin" class="text-center" style="white-space: nowrap;">
              <v-btn icon size="x-small" variant="text" @click="openEditDialog(dept)" style="color: var(--text-secondary);">
                <v-icon size="16">mdi-pencil-outline</v-icon>
                <v-tooltip activator="parent">Edit</v-tooltip>
              </v-btn>
              <v-btn
                icon size="x-small" variant="text"
                :style="{ color: dept.active ? '#B91C1C' : '#15803D' }"
                @click="confirmToggle(dept)"
              >
                <v-icon size="16">{{ dept.active ? 'mdi-domain-off' : 'mdi-domain' }}</v-icon>
                <v-tooltip activator="parent">{{ dept.active ? 'Deactivate' : 'Activate' }}</v-tooltip>
              </v-btn>
            </td>
          </tr>
        </tbody>
      </v-table>
    </div>

    <!-- ── Add/Edit Dialog ── -->
    <v-dialog v-model="formDialog" max-width="400" persistent>
      <div class="dialog-card">
        <div class="dialog-header">
          <h2 class="dialog-title">{{ isEditing ? 'Update Department' : 'Add Department' }}</h2>
          <v-btn icon size="small" variant="text" @click="closeFormDialog">
            <v-icon size="18">mdi-close</v-icon>
          </v-btn>
        </div>
        <div class="dialog-body">
          <v-form ref="departmentForm" v-model="formValid">
            <v-text-field
              v-model="form.name"
              label="Department Name"
              variant="outlined"
              density="comfortable"
              hide-details="auto"
              clearable
              :rules="departmentNameRules"
            />
          </v-form>
        </div>
        <div class="dialog-footer">
          <v-btn variant="text" size="small" @click="closeFormDialog" style="font-size: 0.8rem;">Cancel</v-btn>
          <v-btn 
          color="primary" 
          size="small" 
          :loading="saving"
          :disabled="!formValid"
          @click="saveDepartment" 
          style="font-size: 0.8rem;
          color: white;
          font-weight: 600;">
            {{ isEditing ? 'Update' : 'Add Department' }}
          </v-btn>
        </div>
      </div>
    </v-dialog>

    <!-- ── Toggle Status Confirm Dialog ── -->
    <v-dialog v-model="toggleDialog" max-width="400">
      <div class="dialog-card" v-if="selectedDepartment">
        <div class="dialog-header">
          <h2 class="dialog-title">Confirm Action</h2>
          <v-btn icon size="small" variant="text" @click="toggleDialog = false">
            <v-icon size="18">mdi-close</v-icon>
          </v-btn>
        </div>
        <div class="dialog-body">
          <p class="dialog-text">
            Are you sure you want to
            <strong>{{ selectedDepartment.active ? 'deactivate' : 'activate' }}</strong>{{ ' ' }}
            <strong>{{ selectedDepartment.name }}</strong>?
            {{ selectedDepartment.active
              ? 'This will prevent it from being assigned to employees.'
              : 'This will allow it to be assigned to employees again.' }}
          </p>
        </div>
        <div class="dialog-footer">
          <v-btn variant="text" size="small" @click="toggleDialog = false" style="font-size: 0.8rem;">Cancel</v-btn>
          <v-btn
            :color="selectedDepartment.active ? 'error' : 'success'"
            size="small"
            :loading="toggling"
            @click="toggleStatus"
            style="font-size: 0.8rem; 
            color: white;
            font-weight: 600;"
          >
            {{ selectedDepartment.active ? 'Deactivate' : 'Activate' }}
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
  import { useAuthStore } from '@/stores/auth'
  import { storeToRefs } from 'pinia'

  // ── State ──
  const departments    = ref([])
  const loading        = ref(false)
  const saving         = ref(false)
  const toggling       = ref(false)
  const search         = ref('')
  const statusFilter   = ref(null)
  const statusOptions  = ['Active', 'Inactive']

  let searchTimeout = null

  const formDialog         = ref(false)
  const toggleDialog       = ref(false)
  const isEditing          = ref(false)
  const selectedDepartment = ref(null)

  const departmentForm = ref(null)
  const formValid      = ref(false)

  const form = reactive({ name: '' })

  const snackbar = reactive({ show: false, message: '', color: 'success' })

  // Validation
  const departmentNameRules = [
    v => !!v || 'Required',
    v => v.trim().length >= 2 || 'Department name must be at least 2 characters',
    v => v.trim().length <= 100 || 'Department name cannot exceed 100 characters',
  ]

  // Computed filter 
  const filteredDepartments = computed(() => {
    return departments.value.filter(dept => {
      if (search.value && !dept.name.toLowerCase().includes(search.value.toLowerCase())) return false
      if (statusFilter.value === 'Active' && !dept.active) return false
      if (statusFilter.value === 'Inactive' && dept.active) return false
      return true
    })
  })

  // Role
  const authStore = useAuthStore()
  const { isAdmin } = storeToRefs(authStore)

  // Lifecycle
  onMounted(() => fetchDepartments())

  // Fetch
  async function fetchDepartments() {
    loading.value = true
    try {
      departments.value = await api.get('/departments', true)
    } catch (err) {
      showSnackbar(err.message || 'Failed to load departments.', 'error')
    } finally {
      loading.value = false
    }
  }

  function onSearchChange() {
    clearTimeout(searchTimeout)
    searchTimeout = setTimeout(() => fetchDepartments(), 400)
  }

  // Dialogs
  function openAddDialog() {
    isEditing.value = false
    form.name = ''
    formDialog.value = true
  }

  function openEditDialog(dept) {
    isEditing.value          = true
    selectedDepartment.value = dept
    form.name                = dept.name
    formDialog.value         = true
  }

  function closeFormDialog() {
    formDialog.value = false
    departmentForm.value?.reset()
  }

  function confirmToggle(dept) {
    selectedDepartment.value = dept
    toggleDialog.value = true
  }

  // Save
  async function saveDepartment() {
    const { valid } = await departmentForm.value.validate()
    if (!valid) return

    saving.value = true
    try {
      if (isEditing.value) {
        await api.put(`/departments/${selectedDepartment.value.id}`, form, true)
        showSnackbar('Department updated successfully.')
      } else {
        await api.post('/departments', form, true)
        showSnackbar('Department added successfully.')
      }
      formDialog.value = false
      fetchDepartments()
    } catch (err) {
      showSnackbar(err.message || 'Failed to save department.', 'error')
    } finally {
      saving.value = false
    }
  }

  async function toggleStatus() {
    toggling.value = true
    try {
      if (selectedDepartment.value.active) {
        await api.delete(`/departments/${selectedDepartment.value.id}`, true)
        showSnackbar('Department deactivated successfully.')
      } else {
        await api.patch(`/departments/${selectedDepartment.value.id}/activate`, null, true)
        showSnackbar('Department activated successfully.')
      }
      toggleDialog.value = false
      fetchDepartments()
    } catch (err) {
      showSnackbar(err.message || 'Failed to update department status.', 'error')
    } finally {
      toggling.value = false
    }
  }

  // Helpers
  function showSnackbar(message, color = 'success') {
    snackbar.message = message
    snackbar.color   = color
    snackbar.show    = true
  }
</script>

<style scoped>
  .inactive-row td { opacity: 0.4; }
</style>