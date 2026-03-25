<template>
  <div class="page-container">

    <!-- Page Header -->
    <div class="page-header">
      <div>
        <h1 class="page-title">Employees</h1>
      </div>
      <v-btn
        color="primary"
        prepend-icon="mdi-plus"
        @click="openAddDialog"
        size="small"
        style="font-family: 'Plus Jakarta Sans', sans-serif; font-weight: 600; font-size: 0.8rem; color: white;"
      >
        Add Employee
      </v-btn>
    </div>

    <!-- Filter Bar -->
    <div class="filter-bar">
      <v-text-field
        v-model="search"
        placeholder="Search by Employee ID or by Name..."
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
        v-model="departmentFilter"
        :items="departments"
        item-title="name"
        item-value="id"
        placeholder="All Departments"
        prepend-inner-icon="mdi-office-building-outline"
        variant="outlined"
        hide-details
        clearable
        density="compact"
        class="filter-select"
        @update:model-value="onFilterChange"
      />
      <v-text-field
        v-model.number="minAge"
        placeholder="Min Age"
        prepend-inner-icon="mdi-account-arrow-down-outline"
        variant="outlined"
        hide-details
        clearable
        density="compact"
        type="number"
        style="max-width: 160px;"
        @update:model-value="onFilterChange"
        @input="limitInput($event, 'minAge')"
      />
      <v-text-field
        v-model.number="maxAge"
        placeholder="Max Age"
        prepend-inner-icon="mdi-account-arrow-up-outline"
        variant="outlined"
        hide-details
        clearable
        density="compact"
        type="number"
        style="max-width: 160px;"
        @update:model-value="onFilterChange"
        @input="limitInput($event, 'maxAge')"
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
        @update:model-value="onFilterChange"
      />
      <v-select
        v-model="pageSize"
        :items="pageSizeOptions"
        label="Rows per page"
        variant="outlined"
        hide-details
        density="compact"
        style="max-width: 130px;"
        @update:model-value="onPageSizeChange"
      />
      <v-btn
        variant="tonal"
        density="compact"
        prepend-icon="mdi-filter-off-outline"
        :disabled="!hasFilters"
        :color="hasFilters ? 'error' : undefined"
        style="font-size: 0.8rem; white-space: nowrap; flex-shrink: 0; height: 40px; padding: 0 12px;"
        @click="clearFilters"
      >
        Clear Filters
      </v-btn>
    </div>

    <!-- Table Card -->
    <div class="table-card">
      <div class="table-meta">
        <span class="table-count">{{ totalElements }} employee{{ totalElements !== 1 ? 's' : '' }} found</span>
      </div>

      <v-progress-linear :active="loading" indeterminate color="primary" height="2" />

      <v-table class="sys-table">
        <thead>
          <tr>
            <th>Employee ID</th>
            <th>Name</th>
            <th>Age</th>
            <th class="d-none d-sm-table-cell">Department</th>
            <th>Salary</th>
            <th>Status</th>
            <th class="text-center">Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr v-if="employees.length === 0 && !loading">
            <td colspan="5" class="empty-row">No employees found.</td>
          </tr>
          <tr
            v-for="emp in employees"
            :key="emp.employeeId"
            :class="{ 'inactive-row': !emp.active }"
          >
            <td>{{ emp.employeeId }}</td>
            <td>
              <div style="font-weight: 500;">{{ emp.fullName }}</div>
            </td>
            <td class="d-none d-sm-table-cell">{{ emp.age }}</td>
            <td class="d-none d-sm-table-cell">{{ emp.departmentName }}</td>
            <td class="d-none d-sm-table-cell">{{ formatCurrency(emp.salary) }}</td>
            <td>
              <span class="status-badge" :class="emp.active ? 'status-active' : 'status-inactive'">
                {{ emp.active ? 'Active' : 'Inactive' }}
              </span>
            </td>
            <td class="text-center" style="white-space: nowrap;">
              <v-btn icon size="x-small" variant="text" @click="openViewDialog(emp)" style="color: var(--text-secondary);">
                <v-icon size="16">mdi-eye-outline</v-icon>
                <v-tooltip activator="parent">View</v-tooltip>
              </v-btn>
              <v-btn icon size="x-small" variant="text" @click="openEditDialog(emp)" style="color: var(--text-secondary);">
                <v-icon size="16">mdi-pencil-outline</v-icon>
                <v-tooltip activator="parent">Edit</v-tooltip>
              </v-btn>
              <v-btn
                icon size="x-small" variant="text"
                :style="{ color: emp.active ? '#B91C1C' : '#15803D' }"
                @click="confirmToggle(emp)"
              >
                <v-icon size="16">{{ emp.active ? 'mdi-account-off-outline' : 'mdi-account-check-outline' }}</v-icon>
                <v-tooltip activator="parent">{{ emp.active ? 'Deactivate' : 'Activate' }}</v-tooltip>
              </v-btn>
            </td>
          </tr>
        </tbody>
      </v-table>

      <div v-if="totalPages > 1" class="table-pagination">
        <v-pagination
          v-model="page"
          :length="totalPages"
          :total-visible="5"
          color="primary"
          density="compact"
          @update:model-value="fetchEmployees"
        />
      </div>
    </div>

    <!-- ── View Dialog ── -->
    <v-dialog v-model="viewDialog" max-width="500">
      <div class="dialog-card" v-if="selectedEmployee">
        <div class="dialog-header">
          <h2 class="dialog-title">Employee Details</h2>
          <v-btn icon size="small" variant="text" @click="viewDialog = false">
            <v-icon size="18">mdi-close</v-icon>
          </v-btn>
        </div>
        <div class="dialog-body">
          <div class="detail-grid">
            <div>
              <p class="detail-label">Employee ID</p>
              <p class="detail-value">{{ selectedEmployee.employeeId }}</p>
            </div>
            <div>
              <p class="detail-label">Full Name</p>
              <p class="detail-value">{{ selectedEmployee.fullName }}</p>
            </div>
            <div>
              <p class="detail-label">Age</p>
              <p class="detail-value">{{ selectedEmployee.age }}</p>
            </div>
            <div>
              <p class="detail-label">Date of Birth</p>
              <p class="detail-value">{{ selectedEmployee.dateOfBirth }}</p>
            </div>
            <div>
              <p class="detail-label">Department</p>
              <p class="detail-value">{{ selectedEmployee.departmentName }}</p>
            </div>
            <div>
              <p class="detail-label">Salary</p>
              <p class="detail-value">{{ formatCurrency(selectedEmployee.salary) }}</p>
            </div>
            <div>
              <p class="detail-label">Status</p>
              <span class="status-badge" :class="selectedEmployee.active ? 'status-active' : 'status-inactive'">
                {{ selectedEmployee.active ? 'Active' : 'Inactive' }}
              </span>
            </div>
          </div>
        </div>
        <div class="dialog-footer">
          <v-btn variant="text" size="small" @click="viewDialog = false" style="font-size: 0.8rem;">Close</v-btn>
        </div>
      </div>
    </v-dialog>

    <!-- ── Add/Edit Dialog ── -->
    <v-dialog v-model="formDialog" max-width="500" persistent>
      <div class="dialog-card">
        <div class="dialog-header">
          <h2 class="dialog-title">{{ isEditing ? 'Update Employee' : 'Add Employee' }}</h2>
          <v-btn icon size="small" variant="text" @click="closeFormDialog">
            <v-icon size="18">mdi-close</v-icon>
          </v-btn>
        </div>
        <div class="dialog-body">
          <v-form ref="employeeForm" v-model="formValid">
            <v-row dense>
              <v-col cols="6">
                <v-text-field
                  v-model="form.firstName"
                  label="First Name"
                  variant="outlined"
                  density="comfortable"
                  hide-details="auto"
                  class="mb-3"
                  clearable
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
                  clearable
                  @keypress="restrictNameInput"
                  :rules="nameRules"
                />
              </v-col>
              <v-col cols="12">
                <v-menu
                  v-model="dateMenu"
                  :close-on-content-click="false"
                  transition="scale-transition"
                >
                  <template #activator="{ props }">
                    <v-text-field
                      v-bind="props"
                      :model-value="form.dateOfBirth"
                      label="Date of Birth"
                      variant="outlined"
                      density="comfortable"
                      hide-details="auto"
                      class="mb-3"
                      prepend-inner-icon="mdi-calendar"
                      readonly
                      :rules="[v => !!v || 'Required']"
                    />
                  </template>
                  <v-date-picker
                    v-model="datePickerValue"
                    color="primary"
                    :max="maxDate"
                    @update:model-value="onDateSelected"
                  />
                </v-menu>
              </v-col>
              <v-col cols="12">
                <v-select
                  v-model="form.departmentId"
                  :items="departments"
                  item-title="name"
                  item-value="id"
                  label="Department"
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
                  label="Salary"
                  type="number"
                  variant="outlined"
                  density="comfortable"
                  hide-details="auto"
                  class="mb-3"
                  clearable
                  :rules="[
                    v => !!v || 'Required',
                    v => Number(v) > 0 || 'Salary must be greater than zero'
                  ]"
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
            @click="saveEmployee" 
            style="font-size: 0.8rem;
            color: white;
            font-weight: 600;">
            {{ isEditing ? 'Update' : 'Add Employee' }}
          </v-btn>
        </div>
      </div>
    </v-dialog>

    <!-- ── Toggle Status Confirm Dialog ── -->
    <v-dialog v-model="toggleDialog" max-width="400">
      <div class="dialog-card" v-if="selectedEmployee">
        <div class="dialog-header">
          <h2 class="dialog-title">Confirm Action</h2>
          <v-btn icon size="small" variant="text" @click="toggleDialog = false">
            <v-icon size="18">mdi-close</v-icon>
          </v-btn>
        </div>
        <div class="dialog-body">
          <p class="dialog-text">
            Are you sure you want to
            <strong>{{ selectedEmployee.active ? 'deactivate' : 'activate' }}</strong>{{ ' ' }}
            <strong>{{ selectedEmployee.fullName }}</strong>?
            {{ selectedEmployee.active
              ? 'This will prevent them from accessing the system.'
              : 'This will restore their access to the system.' }}
          </p>
        </div>
        <div class="dialog-footer">
          <v-btn variant="text" size="small" @click="toggleDialog = false" style="font-size: 0.8rem;">Cancel</v-btn>
          <v-btn
            :color="selectedEmployee.active ? 'error' : 'success'"
            size="small"
            :loading="saving"
            @click="toggleStatus"
            style="font-size: 0.8rem; font-weight: 600;"
          >
            {{ selectedEmployee.active ? 'Deactivate' : 'Activate' }}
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
  import { ref, reactive, onMounted, computed} from 'vue'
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
  const page             = ref(1)
  const totalPages       = ref(0)
  const totalElements    = ref(0)
  const pageSize         = ref(5)
  const pageSizeOptions  = [5, 10, 25, 50]
  const dateMenu         = ref(false)
  const datePickerValue  = ref(null)
  const minAge           = ref(null)
  const maxAge           = ref(null)

  let searchTimeout = null

  const viewDialog       = ref(false)
  const formDialog       = ref(false)
  const toggleDialog     = ref(false)
  const isEditing        = ref(false)
  const selectedEmployee = ref(null)
  const employeeForm     = ref(null)
  const formValid        = ref(false)

  const form = reactive({
    firstName: '',
    lastName: '',
    dateOfBirth: '',
    departmentId: null,
    salary: '',
  })

  const snackbar = reactive({ show: false, message: '', color: 'success' })

  // ── Validation ──
  const nameRules = [
    v => !!v || 'Required',
    v => /[a-zA-ZÀ-ÿ]/.test(v) || 'Must contain at least 1 letter',
    v => /^[a-zA-ZÀ-ÿ' \-]{2,50}$/.test(v) || 'Only letters, spaces, hyphens, apostrophes (2–50 chars)',
  ]

  function restrictNameInput(event) {
    const char = String.fromCharCode(event.charCode)
    if (!/[a-zA-ZÀ-ÿ' \-]/.test(char)) {
      event.preventDefault()
    }
  }

  // Clear filters
  const hasFilters = computed(() =>
    search.value.length > 0 ||
    departmentFilter.value !== null ||
    minAge.value !== null ||
    maxAge.value !== null ||
    statusFilter.value !== null
  )

  function clearFilters() {
    search.value           = ''
    departmentFilter.value = null
    minAge.value           = null
    maxAge.value           = null
    statusFilter.value     = null
    page.value             = 1
    fetchEmployees()
  }
  // Date picker
  const maxDate = computed(() => {
    const d = new Date()
    d.setFullYear(d.getFullYear() - 18)
    return d
  })

  function onDateSelected(val) {
    const d = new Date(val)
    const year  = d.getFullYear()
    const month = String(d.getMonth() + 1).padStart(2, '0')
    const day   = String(d.getDate()).padStart(2, '0')
    form.dateOfBirth = `${year}-${month}-${day}`
    dateMenu.value = false
  }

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
      if (search.value)                      params.append('name', search.value)
      if (departmentFilter.value)            params.append('departmentId', departmentFilter.value)
      if (statusFilter.value === 'Active')   params.append('active', true)
      if (statusFilter.value === 'Inactive') params.append('active', false)
      if (minAge.value)                      params.append('minAge', minAge.value)
      if (maxAge.value)                      params.append('maxAge', maxAge.value)
      params.append('page', page.value - 1)
      params.append('size', pageSize.value)

      const data = await api.get(`/employees/search-filter?${params.toString()}`, true)
      employees.value     = data.content
      totalPages.value    = data.totalPages
      totalElements.value = data.totalElements
    } catch (err) {
      showSnackbar(err.message || 'Failed to load employees.', 'error')
    } finally {
      loading.value = false
    }
  }

  async function fetchDepartments() {
    try {
      const data = await api.get('/departments', true)
      departments.value = data.filter(d => d.active)
    } catch (err) {
      showSnackbar(err.message || 'Failed to load departments.', 'error')
    }
  }

  function onSearchChange() {
    clearTimeout(searchTimeout)
    searchTimeout = setTimeout(() => {
      page.value = 1
      fetchEmployees()
    }, 400)
  }

  function onSearchClear() {
    search.value = ''
    page.value   = 1
    fetchEmployees()
  }

  function onFilterChange() {
    page.value = 1
    fetchEmployees()
  }

  function onPageSizeChange() {
    page.value = 1       
    fetchEmployees()
  }

  function limitInput(event, field) {
    const input = event.target
    if (input.value.length > 3) {
      input.value = input.value.slice(0, 3)
      // sync back to the v-model
      if (field === 'minAge') minAge.value = Number(input.value)
      if (field === 'maxAge') maxAge.value = Number(input.value)
    }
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
    isEditing.value        = true
    selectedEmployee.value = emp
    form.firstName         = emp.firstName
    form.lastName          = emp.lastName
    form.dateOfBirth       = emp.dateOfBirth
    datePickerValue.value  = emp.dateOfBirth ? new Date(emp.dateOfBirth) : null
    form.departmentId      = departments.value.find(d => d.name === emp.departmentName)?.id || null
    form.salary            = emp.salary
    formDialog.value       = true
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
    datePickerValue.value = null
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

<style scoped>
  .inactive-row td { opacity: 0.4; }
</style>