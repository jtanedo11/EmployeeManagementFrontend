<template>
  <v-container class="py-8">

    <div class="mb-6">
      <h1 class="text-h5 font-weight-bold">Employees</h1>
    </div>

    <!-- Search & Filter -->
    <v-row class="mb-4" align="center">
      <v-col cols="12" sm="6">
        <v-text-field
          v-model="search"
          placeholder="Search by Employee ID or by Name..."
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
          v-model="departmentFilter"
          :items="departments"
          item-title="name"
          item-value="id"
          placeholder="All Departments"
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
          @update:model-value="onFilterChange"
        />
      </v-col>
    </v-row>

    <v-row class="mb-3" align="center">
      <v-col>
        <p class="text-body-2 text-medium-emphasis">{{ totalElements }} employee{{ totalElements !== 1 ? 's' : '' }} found</p>
      </v-col>
      <v-col class="d-flex justify-end">
        <v-btn color="primary" prepend-icon="mdi-plus" @click="openAddDialog">
          Add Employee
        </v-btn>
      </v-col>
    </v-row>

    <!-- Table -->
    <v-card elevation="1">
      <v-progress-linear :active="loading" indeterminate color="primary" />
      <v-table>
        <thead>
          <tr>
            <th>Employee ID</th>
            <th>Name</th>
            <th>Department</th>
            <th>Status</th>
            <th class="text-center">Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr v-if="employees.length === 0">
            <td colspan="5" class="text-center text-medium-emphasis py-6">No employees found.</td>
          </tr>
          <tr v-for="emp in employees" :key="emp.employeeId" :class="{ 'inactive-row': !emp.active }">
            <td>{{ emp.employeeId }}</td>
            <td>{{ emp.firstName }} {{ emp.lastName }}</td>
            <td>{{ emp.departmentName }}</td>
            <td>
              <v-chip :color="emp.active ? 'success' : 'error'" size="small">
                {{ emp.active ? 'Active' : 'Inactive' }}
              </v-chip>
            </td>
            <td class="text-center">
              <v-btn icon size="small" variant="text" @click="openViewDialog(emp)">
                <v-icon>mdi-eye-outline</v-icon>
                <v-tooltip activator="parent">View</v-tooltip>
              </v-btn>
              <v-btn icon size="small" variant="text" @click="openEditDialog(emp)">
                <v-icon>mdi-pencil-outline</v-icon>
                <v-tooltip activator="parent">Edit</v-tooltip>
              </v-btn>
              <v-btn icon size="small" variant="text" :color="emp.active ? 'error' : 'success'" @click="confirmToggle(emp)">
                <v-icon>{{ emp.active ? 'mdi-account-off-outline' : 'mdi-account-check-outline' }}</v-icon>
                <v-tooltip activator="parent">{{ emp.active ? 'Deactivate' : 'Activate' }}</v-tooltip>
              </v-btn>
            </td>
          </tr>
        </tbody>
      </v-table>
      <div v-if="totalPages > 1" class="d-flex justify-center mt-4">
        <v-pagination
          v-model="page"
          :length="totalPages"
          :total-visible="5"
          color="primary"
          @update:model-value="fetchEmployees"
        />
      </div>
    </v-card>

    <!-- ── View Dialog ── -->
    <v-dialog v-model="viewDialog" max-width="500">
      <v-card v-if="selectedEmployee" class="pa-6">
        <h2 class="text-h6 font-weight-bold mb-4">Employee Details</h2>
        <v-divider class="mb-4" />
        <v-row dense>
          <v-col cols="6"><p class="text-caption text-medium-emphasis">Employee ID</p><p>{{ selectedEmployee.employeeId }}</p></v-col>
          <v-col cols="6"><p class="text-caption text-medium-emphasis">Full Name</p><p>{{ selectedEmployee.firstName }} {{ selectedEmployee.lastName }}</p></v-col>
          <v-col cols="6"><p class="text-caption text-medium-emphasis">Age</p><p>{{ selectedEmployee.age }}</p></v-col>
          <v-col cols="6"><p class="text-caption text-medium-emphasis">Date of Birth</p><p>{{ selectedEmployee.dateOfBirth }}</p></v-col>
          <v-col cols="6"><p class="text-caption text-medium-emphasis">Department</p><p>{{ selectedEmployee.departmentName }}</p></v-col>
          <v-col cols="6"><p class="text-caption text-medium-emphasis">Salary</p><p>{{ formatCurrency(selectedEmployee.salary) }}</p></v-col>
          <v-col cols="6">
            <p class="text-caption text-medium-emphasis">Status</p>
            <v-chip :color="selectedEmployee.active ? 'success' : 'error'" size="small">
              {{ selectedEmployee.active ? 'Active' : 'Inactive' }}
            </v-chip>
          </v-col>
        </v-row>
        <div class="d-flex justify-end mt-6">
          <v-btn variant="text" @click="viewDialog = false">Close</v-btn>
        </div>
      </v-card>
    </v-dialog>

    <!-- ── Add/Edit Dialog ── -->
    <v-dialog v-model="formDialog" max-width="500" persistent>
      <v-card class="pa-6">
        <h2 class="text-h6 font-weight-bold mb-4">{{ isEditing ? 'Update Employee' : 'Add Employee' }}</h2>
        <v-divider class="mb-4" />
        <v-form ref="employeeForm" v-model="formValid">
          <v-row dense>
            <v-col cols="6">
              <v-text-field
                v-model="form.firstName"
                label="First Name*"
                variant="outlined"
                density="comfortable"
                hide-details="auto"
                class="mb-3"
                :rules="[v => !!v || 'Required']"
              />
            </v-col>
            <v-col cols="6">
              <v-text-field
                v-model="form.lastName"
                label="Last Name*"
                variant="outlined"
                density="comfortable"
                hide-details="auto"
                class="mb-3"
                :rules="[v => !!v || 'Required']"
              />
            </v-col>
            <v-col cols="12">
              <v-text-field
                v-model="form.dateOfBirth"
                label="Date of Birth*"
                type="date"
                variant="outlined"
                density="comfortable"
                hide-details="auto"
                class="mb-3"
                :rules="[v => !!v || 'Required']"
              />
            </v-col>
            <v-col cols="12">
              <v-select
                v-model="form.departmentId"
                :items="departments"
                item-title="name"
                item-value="id"
                label="Department*"
                variant="outlined"
                density="comfortable"
                hide-details="auto"
                class="mb-3"
                :rules="[v => !!v || 'Required']"
              />
            </v-col>
            <v-col cols="12">
              <v-text-field
                v-model="form.salary"
                label="Salary*"
                type="number"
                variant="outlined"
                density="comfortable"
                hide-details="auto"
                class="mb-3"
                :rules="[
                  v => !!v || 'Required',
                  v => Number(v) > 0 || 'Salary must be greater than zero'
                ]"
              />
            </v-col>
          </v-row>
        </v-form>
        <div class="d-flex ga-3 justify-end mt-2">
          <v-btn variant="text" @click="closeFormDialog">Cancel</v-btn>
          <v-btn color="primary" :loading="saving" @click="saveEmployee">
            {{ isEditing ? 'Update' : 'Add' }}
          </v-btn>
        </div>
      </v-card>
    </v-dialog>

    <!-- ── Toggle Status Confirm Dialog ── -->
    <v-dialog v-model="toggleDialog" max-width="400">
      <v-card v-if="selectedEmployee" class="pa-6">
        <h2 class="text-h6 font-weight-bold mb-2">Confirm</h2>
        <p class="text-medium-emphasis mb-6">
          Are you sure you want to {{ selectedEmployee.active ? 'deactivate' : 'activate' }}
          <strong>{{ selectedEmployee.firstName }} {{ selectedEmployee.lastName }}</strong>?
        </p>
        <div class="d-flex ga-3 justify-end">
          <v-btn variant="text" @click="toggleDialog = false">Cancel</v-btn>
          <v-btn :color="selectedEmployee.active ? 'error' : 'success'" :loading="saving" @click="toggleStatus">
            {{ selectedEmployee.active ? 'Deactivate' : 'Activate' }}
          </v-btn>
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
const employees        = ref([])
const departments      = ref([])
const loading          = ref(false)
const saving           = ref(false)
const search           = ref('')
const departmentFilter = ref(null)
const statusFilter     = ref(null)
const statusOptions    = ['Active', 'Inactive']

let searchTimeout = null

const viewDialog   = ref(false)
const formDialog   = ref(false)
const toggleDialog = ref(false)
const isEditing    = ref(false)
const selectedEmployee = ref(null)

const employeeForm = ref(null)
const formValid    = ref(false)

const page = ref(1)
const totalPages = ref(0)
const totalElements = ref(0)
const pageSize = ref(10)

const form = reactive({
  firstName: '',
  lastName: '',
  dateOfBirth: '',
  departmentId: null,
  salary: '',
})

const snackbar = reactive({ show: false, message: '', color: 'success' })

// ── Computed filter ──
const filteredEmployees = computed(() => {
  return employees.value.filter(emp => {
    if (statusFilter.value === 'Active' && !emp.active) return false
    if (statusFilter.value === 'Inactive' && emp.active) return false
    return true
  })
})

// ── Lifecycle ──
onMounted(() => {
  fetchEmployees()
  fetchDepartments()
})

// ── Fetch ──
async function fetchEmployees() {
  loading.value = true
  try {
    const params = new URLSearchParams()
    if (search.value) params.append('name', search.value)
    if (departmentFilter.value) params.append('departmentId', departmentFilter.value)
    if (statusFilter.value === 'Active') params.append('active', true)
    if (statusFilter.value === 'Inactive') params.append('active', false)
    params.append('page', page.value - 1)
    params.append('size', pageSize.value)

    const data = await api.get(`/employees/search-filter?${params.toString()}`, true)
    employees.value = data.content
    totalPages.value = data.totalPages
    totalElements.value = data.totalElements
  } catch (err) {
    showSnackbar(err.message || 'Failed to load employees.', 'error')
  } finally {
    loading.value = false
  }
}

async function fetchDepartments() {
  try {
    departments.value = await api.get('/departments', true)
  } catch (err) {
    showSnackbar(err.message || 'Failed to load departments.', 'error')
  }
}

function onSearchChange() {
  clearTimeout(searchTimeout)
  searchTimeout = setTimeout(() => fetchEmployees(), 400)
}

function onFilterChange() {
  page.value = 1
  fetchEmployees()
}

// ── Dialogs ──
function openViewDialog(emp) {
  selectedEmployee.value = emp
  viewDialog.value = true
}

function openAddDialog() {
  isEditing.value = false
  resetForm()
  formDialog.value = true
}

function openEditDialog(emp) {
  isEditing.value = true
  selectedEmployee.value = emp
  form.firstName    = emp.firstName
  form.lastName     = emp.lastName
  form.dateOfBirth  = emp.dateOfBirth
  form.departmentId = departments.value.find(d => d.name === emp.departmentName)?.id || null
  form.salary       = emp.salary
  formDialog.value  = true
}

function closeFormDialog() {
  formDialog.value = false
  resetForm()
}

function confirmToggle(emp) {
  selectedEmployee.value = emp
  toggleDialog.value = true
}

// ── Save ──
async function saveEmployee() {
  const { valid } = await employeeForm.value.validate()
  if (!valid) return

  saving.value = true
  try {
    if (isEditing.value) {
      await api.put(`/employees/${selectedEmployee.value.id}`, form, true)
      showSnackbar('Employee updated successfully.')
    } else {
      await api.post('/employees', form, true)
      showSnackbar('Employee added successfully.')
    }
    formDialog.value = false
    fetchEmployees()
  } catch (err) {
    showSnackbar(err.message || 'Failed to save employee.', 'error')
  } finally {
    saving.value = false
  }
}

async function toggleStatus() {
  saving.value = true
  try {
    if (selectedEmployee.value.active) {
      await api.delete(`/employees/${selectedEmployee.value.id}`, true)
      showSnackbar('Employee deactivated successfully.')
    } else {
      await api.patch(`/employees/${selectedEmployee.value.id}/activate`, null, true)
      showSnackbar('Employee activated successfully.')
    }
    toggleDialog.value = false
    fetchEmployees()
  } catch (err) {
    showSnackbar(err.message || 'Failed to update status.', 'error')
  } finally {
    saving.value = false
  }
}

// ── Helpers ──
function resetForm() {
  form.firstName    = ''
  form.lastName     = ''
  form.dateOfBirth  = ''
  form.departmentId = null
  form.salary       = ''
  employeeForm.value?.reset()
}

function formatCurrency(value) {
  if (!value) return '—'
  return new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP' }).format(value)
}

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