<template>
  <v-container class="py-8">

    <div class="mb-6">
      <h1 class="text-h5 font-weight-bold">Departments</h1>
    </div>

    <!-- Search & Filter -->
    <v-row class="mb-4" align="center">
      <v-col cols="12" sm="6">
        <v-text-field
          v-model="search"
          placeholder="Search by name..."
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
          {{ filteredDepartments.length }} department{{ filteredDepartments.length !== 1 ? 's' : '' }} found
        </p>
      </v-col>
      <v-col class="d-flex justify-end">
        <v-btn color="primary" prepend-icon="mdi-plus" @click="openAddDialog">
          Add Department
        </v-btn>
      </v-col>
    </v-row>

    <!-- Table -->
    <div v-if="loading" class="d-flex justify-center py-8">
      <v-progress-circular indeterminate color="primary" />
    </div>

    <v-card v-else elevation="1">
      <v-table>
        <thead>
          <tr>
            <th>ID</th>
            <th>Name</th>
            <th>Status</th>
            <th class="text-center">Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr v-if="filteredDepartments.length === 0">
            <td colspan="4" class="text-center text-medium-emphasis py-6">No departments found.</td>
          </tr>
          <tr v-for="dept in filteredDepartments" :key="dept.id" :class="{ 'inactive-row': !dept.active }">
            <td>{{ dept.id }}</td>
            <td>{{ dept.name }}</td>
            <td>
              <v-chip :color="dept.active ? 'success' : 'error'" size="small">
                {{ dept.active ? 'Active' : 'Inactive' }}
              </v-chip>
            </td>
            <td class="text-center">
              <v-btn icon size="small" variant="text" @click="openEditDialog(dept)">
                <v-icon>mdi-pencil-outline</v-icon>
                <v-tooltip activator="parent">Edit</v-tooltip>
              </v-btn>
              <v-btn icon size="small" variant="text" color="error" @click="confirmDelete(dept)">
                <v-icon>mdi-trash-can-outline</v-icon>
                <v-tooltip activator="parent">Delete</v-tooltip>
              </v-btn>
            </td>
          </tr>
        </tbody>
      </v-table>
    </v-card>

    <!-- ── Add/Edit Dialog ── -->
    <v-dialog v-model="formDialog" max-width="400" persistent>
      <v-card class="pa-6">
        <h2 class="text-h6 font-weight-bold mb-4">{{ isEditing ? 'Update Department' : 'Add Department' }}</h2>
        <v-divider class="mb-4" />
        <v-form ref="departmentForm" v-model="formValid">
          <v-text-field
            v-model="form.name"
            label="Department Name*"
            variant="outlined"
            density="comfortable"
            hide-details="auto"
            :rules="[v => !!v || 'Required']"
          />
        </v-form>
        <div class="d-flex ga-3 justify-end mt-6">
          <v-btn variant="text" @click="closeFormDialog">Cancel</v-btn>
          <v-btn color="primary" :loading="saving" @click="saveDepartment">
            {{ isEditing ? 'Update' : 'Add' }}
          </v-btn>
        </div>
      </v-card>
    </v-dialog>

    <!-- ── Delete Confirm Dialog ── -->
    <v-dialog v-model="deleteDialog" max-width="400">
      <v-card v-if="selectedDepartment" class="pa-6">
        <h2 class="text-h6 font-weight-bold mb-2">Delete Department</h2>
        <p class="text-medium-emphasis mb-6">
          Are you sure you want to delete <strong>{{ selectedDepartment.name }}</strong>? This cannot be undone.
        </p>
        <div class="d-flex ga-3 justify-end">
          <v-btn variant="text" @click="deleteDialog = false">Cancel</v-btn>
          <v-btn color="error" :loading="deleting" @click="deleteDepartment">Delete</v-btn>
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
const departments    = ref([])
const loading        = ref(false)
const saving         = ref(false)
const deleting       = ref(false)
const search         = ref('')
const statusFilter   = ref(null)
const statusOptions  = ['Active', 'Inactive']

let searchTimeout = null

const formDialog     = ref(false)
const deleteDialog   = ref(false)
const isEditing      = ref(false)
const selectedDepartment = ref(null)

const departmentForm = ref(null)
const formValid      = ref(false)

const form = reactive({ name: '' })

const snackbar = reactive({ show: false, message: '', color: 'success' })

// ── Computed filter ──
const filteredDepartments = computed(() => {
  return departments.value.filter(dept => {
    if (search.value && !dept.name.toLowerCase().includes(search.value.toLowerCase())) return false
    if (statusFilter.value === 'Active' && !dept.active) return false
    if (statusFilter.value === 'Inactive' && dept.active) return false
    return true
  })
})

// ── Lifecycle ──
onMounted(() => fetchDepartments())

// ── Fetch ──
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

// ── Dialogs ──
function openAddDialog() {
  isEditing.value = false
  form.name = ''
  formDialog.value = true
}

function openEditDialog(dept) {
  isEditing.value = true
  selectedDepartment.value = dept
  form.name = dept.name
  formDialog.value = true
}

function closeFormDialog() {
  formDialog.value = false
  departmentForm.value?.reset()
}

function confirmDelete(dept) {
  selectedDepartment.value = dept
  deleteDialog.value = true
}

// ── Save ──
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

async function deleteDepartment() {
  deleting.value = true
  try {
    await api.delete(`/departments/${selectedDepartment.value.id}`, true)
    showSnackbar('Department deleted successfully.')
    deleteDialog.value = false
    fetchDepartments()
  } catch (err) {
    showSnackbar(err.message || 'Failed to delete department.', 'error')
  } finally {
    deleting.value = false
  }
}

// ── Helpers ──
function showSnackbar(message, color = 'success') {
  snackbar.message = message
  snackbar.color   = color
  snackbar.show    = true
}
</script>

<style>
.inactive-row {
  opacity: 0.4;
}
</style>