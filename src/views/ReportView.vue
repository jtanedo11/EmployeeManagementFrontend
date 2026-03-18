<template>
  <v-container class="py-8">

    <div class="mb-6">
      <h1 class="text-h5 font-weight-bold">Reports</h1>
    </div>

    <v-tabs v-model="activeTab" color="primary" class="mb-6">
      <v-tab value="department">By Department</v-tab>
      <v-tab value="age">By Age</v-tab>
    </v-tabs>

    <v-tabs-window v-model="activeTab">

      <!-- ── Tab 1: By Department ── -->
      <v-tabs-window-item value="department">

        <!-- Filter + Export -->
        <v-row class="mb-6" align="center">
          <v-col cols="12" sm="4">
            <v-select
              v-model="selectedDepartment"
              :items="departments"
              item-title="name"
              item-value="id"
              placeholder="All Departments"
              prepend-inner-icon="mdi-domain"
              variant="outlined"
              density="comfortable"
              hide-details
              clearable
              @update:model-value="onDepartmentChange"
            />
          </v-col>
          <v-col cols="12" sm="8" class="d-flex justify-end ga-2">
            <v-btn variant="outlined" prepend-icon="mdi-file-delimited-outline" @click="exportDeptCSV">
              Export CSV
            </v-btn>
            <v-btn variant="outlined" prepend-icon="mdi-file-pdf-box" color="error" @click="exportDeptPDF">
              Export PDF
            </v-btn>
          </v-col>
        </v-row>

        <!-- Stats Cards -->
        <v-row class="mb-6">
          <v-col cols="12" sm="6">
            <v-card elevation="1" class="pa-4">
              <p class="text-caption text-medium-emphasis mb-1">Average Salary</p>
              <p v-if="loadingStats" class="text-h6">
                <v-progress-circular indeterminate size="20" width="2" color="primary" />
              </p>
              <p v-else class="text-h6 font-weight-bold">{{ formatCurrency(avgSalary) }}</p>
              <p class="text-caption text-medium-emphasis mt-1">
                {{ selectedDepartment ? selectedDepartmentName : 'All Departments' }}
              </p>
            </v-card>
          </v-col>
          <v-col cols="12" sm="6">
            <v-card elevation="1" class="pa-4">
              <p class="text-caption text-medium-emphasis mb-1">Average Age</p>
              <p v-if="loadingStats" class="text-h6">
                <v-progress-circular indeterminate size="20" width="2" color="primary" />
              </p>
              <p v-else class="text-h6 font-weight-bold">{{ avgAge ? avgAge.toFixed(1) + ' yrs' : '—' }}</p>
              <p class="text-caption text-medium-emphasis mt-1">
                {{ selectedDepartment ? selectedDepartmentName : 'All Departments' }}
              </p>
            </v-card>
          </v-col>
        </v-row>

        <v-row class="mb-3">
          <v-col>
            <p class="text-body-2 text-medium-emphasis">
              {{ deptEmployees.length }} employee{{ deptEmployees.length !== 1 ? 's' : '' }} found
            </p>
          </v-col>
        </v-row>

        <!-- Table -->
        <v-card elevation="1">
          <v-progress-linear :active="loadingDeptEmployees" indeterminate color="primary" />
          <v-table>
            <thead>
              <tr>
                <th>Employee ID</th>
                <th>Name</th>
                <th>Age</th>
                <th>Department</th>
                <th>Salary</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              <tr v-if="deptEmployees.length === 0 && !loadingDeptEmployees">
                <td colspan="6" class="text-center text-medium-emphasis py-6">No employees found.</td>
              </tr>
              <tr v-for="emp in deptEmployees" :key="emp.employeeId" :class="{ 'inactive-row': !emp.active }">
                <td>{{ emp.employeeId }}</td>
                <td>{{ emp.firstName }} {{ emp.lastName }}</td>
                <td>{{ emp.age }}</td>
                <td>{{ emp.departmentName }}</td>
                <td>{{ formatCurrency(emp.salary) }}</td>
                <td>{{ emp.active ? 'Active' : 'Inactive' }}</td>
              </tr>
            </tbody>
          </v-table>
        </v-card>

      </v-tabs-window-item>

      <!-- ── Tab 2: By Age ── -->
      <v-tabs-window-item value="age">

        <v-row class="mb-6" align="center">
          <v-col cols="12" sm="4">
            <v-btn-toggle v-model="ageSortOrder" color="primary" mandatory variant="outlined" density="comfortable">
              <v-btn value="asc">
                <v-icon start>mdi-sort-ascending</v-icon>
                Youngest First
              </v-btn>
              <v-btn value="desc">
                <v-icon start>mdi-sort-descending</v-icon>
                Oldest First
              </v-btn>
            </v-btn-toggle>
          </v-col>
          <v-col cols="12" sm="8" class="d-flex justify-end ga-2">
            <v-btn variant="outlined" prepend-icon="mdi-file-delimited-outline" @click="exportAgeCSV">
              Export CSV
            </v-btn>
            <v-btn variant="outlined" prepend-icon="mdi-file-pdf-box" color="error" @click="exportAgePDF">
              Export PDF
            </v-btn>
          </v-col>
        </v-row>

        <!-- Stats Cards -->
        <v-row class="mb-6">
          <v-col cols="12" sm="6">
            <v-card elevation="1" class="pa-4">
              <p class="text-caption text-medium-emphasis mb-1">Overall Average Salary</p>
              <p v-if="loadingOverallStats" class="text-h6">
                <v-progress-circular indeterminate size="20" width="2" color="primary" />
              </p>
              <p v-else class="text-h6 font-weight-bold">{{ formatCurrency(overallAvgSalary) }}</p>
              <p class="text-caption text-medium-emphasis mt-1">All Departments</p>
            </v-card>
          </v-col>
          <v-col cols="12" sm="6">
            <v-card elevation="1" class="pa-4">
              <p class="text-caption text-medium-emphasis mb-1">Overall Average Age</p>
              <p v-if="loadingOverallStats" class="text-h6">
                <v-progress-circular indeterminate size="20" width="2" color="primary" />
              </p>
              <p v-else class="text-h6 font-weight-bold">{{ overallAvgAge ? overallAvgAge.toFixed(1) + ' yrs' : '—' }}</p>
              <p class="text-caption text-medium-emphasis mt-1">All Departments</p>
            </v-card>
          </v-col>
        </v-row>

        <v-row class="mb-3">
          <v-col>
            <p class="text-body-2 text-medium-emphasis">
              {{ sortedAgeEmployees.length }} employee{{ sortedAgeEmployees.length !== 1 ? 's' : '' }} found
            </p>
          </v-col>
        </v-row>

        <!-- Table -->
        <v-card elevation="1">
          <v-progress-linear :active="loadingAgeEmployees" indeterminate color="primary" />
          <v-table>
            <thead>
              <tr>
                <th>Employee ID</th>
                <th>Name</th>
                <th>Age</th>
                <th>Date of Birth</th>
                <th>Department</th>
                <th>Salary</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              <tr v-if="sortedAgeEmployees.length === 0 && !loadingAgeEmployees">
                <td colspan="7" class="text-center text-medium-emphasis py-6">No employees found.</td>
              </tr>
              <tr v-for="emp in sortedAgeEmployees" :key="emp.employeeId" :class="{ 'inactive-row': !emp.active }">
                <td>{{ emp.employeeId }}</td>
                <td>{{ emp.firstName }} {{ emp.lastName }}</td>
                <td>{{ emp.age }}</td>
                <td>{{ formatDate(emp.dateOfBirth) }}</td>
                <td>{{ emp.departmentName }}</td>
                <td>{{ formatCurrency(emp.salary) }}</td>
                <td>{{ emp.active ? 'Active' : 'Inactive' }}</td>
              </tr>
            </tbody>
          </v-table>
        </v-card>

      </v-tabs-window-item>

    </v-tabs-window>

  </v-container>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { api } from '@/services/api'

// ── Tabs ──
const activeTab = ref('department')

// ── Department Tab ──
const departments          = ref([])
const selectedDepartment   = ref(null)
const deptEmployees        = ref([])
const avgSalary            = ref(null)
const avgAge               = ref(null)
const loadingStats         = ref(false)
const loadingDeptEmployees = ref(false)

const selectedDepartmentName = computed(() => {
  if (!selectedDepartment.value) return ''
  return departments.value.find(d => d.id === selectedDepartment.value)?.name || ''
})

// ── Age Tab ──
// Backend returns sorted by dateOfBirth ASC = oldest birth year first = oldest person first
// So 'asc' (youngest first) = reversed, 'desc' (oldest first) = as-is from backend
const ageEmployees        = ref([])
const ageSortOrder        = ref('asc')
const overallAvgSalary    = ref(null)
const overallAvgAge       = ref(null)
const loadingAgeEmployees = ref(false)
const loadingOverallStats = ref(false)

const sortedAgeEmployees = computed(() => {
  // Backend sorts by dateOfBirth ASC = oldest first
  // 'asc' = youngest first = reverse the array
  // 'desc' = oldest first = keep as-is
  if (ageSortOrder.value === 'asc') return [...ageEmployees.value].reverse()
  return ageEmployees.value
})

// ── Lifecycle ──
onMounted(() => {
  fetchDepartments()
  fetchStats()
  fetchDeptEmployees()
})

watch(activeTab, (tab) => {
  if (tab === 'age' && ageEmployees.value.length === 0) {
    fetchAgeEmployees()
    fetchOverallStats()
  }
})

// ── Fetch ──
async function fetchDepartments() {
  try {
    const data = await api.get('/departments', true)
    departments.value = data.filter(d => d.active)
  } catch (err) {
    console.error('Failed to load departments', err)
  }
}

async function fetchStats() {
  loadingStats.value = true
  try {
    const params = selectedDepartment.value ? `?departmentId=${selectedDepartment.value}` : ''
    const [salary, age] = await Promise.all([
      api.get(`/employees/stats/average-salary${params}`, true),
      api.get(`/employees/stats/average-age${params}`, true),
    ])
    avgSalary.value = salary
    avgAge.value    = age
  } catch (err) {
    console.error('Failed to load stats', err)
  } finally {
    loadingStats.value = false
  }
}

async function fetchDeptEmployees() {
  loadingDeptEmployees.value = true
  try {
    if (selectedDepartment.value) {
      deptEmployees.value = await api.get(`/employees/report/department/${selectedDepartment.value}`, true)
    } else {
      const data = await api.get('/employees/search-filter?page=0&size=1000', true)
      deptEmployees.value = data.content
    }
  } catch (err) {
    console.error('Failed to load department employees', err)
  } finally {
    loadingDeptEmployees.value = false
  }
}

async function fetchAgeEmployees() {
  loadingAgeEmployees.value = true
  try {
    ageEmployees.value = await api.get('/employees/report/age', true)
  } catch (err) {
    console.error('Failed to load age report', err)
  } finally {
    loadingAgeEmployees.value = false
  }
}

async function fetchOverallStats() {
  loadingOverallStats.value = true
  try {
    const [salary, age] = await Promise.all([
      api.get('/employees/stats/average-salary', true),
      api.get('/employees/stats/average-age', true),
    ])
    overallAvgSalary.value = salary
    overallAvgAge.value    = age
  } catch (err) {
    console.error('Failed to load overall stats', err)
  } finally {
    loadingOverallStats.value = false
  }
}

function onDepartmentChange() {
  fetchStats()
  fetchDeptEmployees()
}

// ── CSV Export ──
function downloadCSV(filename, headers, rows, statsRows) {
  const lines = []

  // Stats section
  if (statsRows.length > 0) {
    statsRows.forEach(([label, value]) => lines.push(`"${label}","${value}"`))
    lines.push('')
  }

  // Headers (bold not supported in CSV but we add them clearly)
  lines.push(headers.map(h => `"${h}"`).join(','))

  // Rows
  rows.forEach(row => lines.push(row.map(cell => `"${cell ?? ''}"`).join(',')))

  const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' })
  const url  = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href     = url
  link.download = filename
  link.click()
  URL.revokeObjectURL(url)
}

// ── PDF Export ──
async function downloadPDF(title, subtitle, headers, rows, statsRows, colWidths) {
  const { default: jsPDF } = await import('jspdf')
  const { default: autoTable } = await import('jspdf-autotable')

  const doc = new jsPDF({ orientation: 'landscape' })

  // Title
  doc.setFontSize(16)
  doc.setFont('helvetica', 'bold')
  doc.text('Employee Management System', 14, 16)

  doc.setFontSize(13)
  doc.text(title, 14, 24)

  doc.setFontSize(10)
  doc.setFont('helvetica', 'normal')
  doc.text(subtitle, 14, 31)
  doc.text(`Generated: ${new Date().toLocaleString()}`, 14, 37)

  // Stats table
  if (statsRows.length > 0) {
    autoTable(doc, {
      startY: 43,
      head: [['Metric', 'Value']],
      body: statsRows,
      theme: 'grid',
      headStyles: { fillColor: [26, 86, 219], fontStyle: 'bold' },
      styles: { fontSize: 10 },
      columnStyles: { 0: { cellWidth: 60 }, 1: { cellWidth: 60 } },
      margin: { left: 14 },
    })
  }

  // Employee table
  autoTable(doc, {
    startY: doc.lastAutoTable ? doc.lastAutoTable.finalY + 10 : 53,
    head: [headers],
    body: rows,
    theme: 'striped',
    headStyles: { fillColor: [26, 86, 219], fontStyle: 'bold' },
    styles: { fontSize: 9, overflow: 'linebreak' },
    columnStyles: colWidths,
    margin: { left: 14, right: 14 },
  })

  doc.save(`${title.replace(/ /g, '_')}_${new Date().toISOString().slice(0, 10)}.pdf`)
}

// ── Department Exports ──
function exportDeptCSV() {
  const label = selectedDepartment.value ? selectedDepartmentName.value : 'All Departments'
  const statsRows = [
    ['Average Salary', formatCurrency(avgSalary.value)],
    ['Average Age',    avgAge.value ? avgAge.value.toFixed(1) + ' yrs' : '—'],
    ['Department',     label],
    ['Total Employees', deptEmployees.value.length],
  ]
  const headers = ['Employee ID', 'First Name', 'Last Name', 'Age', 'Department', 'Salary', 'Status']
  const rows = deptEmployees.value.map(emp => [
    emp.employeeId,
    emp.firstName,
    emp.lastName,
    emp.age,
    emp.departmentName,
    formatCurrency(emp.salary),
    emp.active ? 'Active' : 'Inactive',
  ])
  downloadCSV(`Department_Report_${label}_${new Date().toISOString().slice(0, 10)}.csv`, headers, rows, statsRows)
}

async function exportDeptPDF() {
  const label = selectedDepartment.value ? selectedDepartmentName.value : 'All Departments'
  const headers = ['Employee ID', 'Name', 'Age', 'Department', 'Salary', 'Status']
  const rows = deptEmployees.value.map(emp => [
    emp.employeeId,
    `${emp.firstName} ${emp.lastName}`,
    emp.age,
    emp.departmentName,
    formatCurrency(emp.salary),
    emp.active ? 'Active' : 'Inactive',
  ])
  const statsRows = [
    ['Average Salary',  formatCurrency(avgSalary.value)],
    ['Average Age',     avgAge.value ? avgAge.value.toFixed(1) + ' yrs' : '—'],
    ['Department',      label],
    ['Total Employees', String(deptEmployees.value.length)],
  ]
  const colWidths = {
    0: { cellWidth: 30 },  // Employee ID
    1: { cellWidth: 50 },  // Name
    2: { cellWidth: 15 },  // Age
    3: { cellWidth: 50 },  // Department
    4: { cellWidth: 40 },  // Salary
    5: { cellWidth: 20 },  // Status
  }
  await downloadPDF('Department Report', label, headers, rows, statsRows, colWidths)
}

// ── Age Exports ──
function exportAgeCSV() {
  const label = ageSortOrder.value === 'asc' ? 'Youngest First' : 'Oldest First'
  const statsRows = [
    ['Overall Average Salary', formatCurrency(overallAvgSalary.value)],
    ['Overall Average Age',    overallAvgAge.value ? overallAvgAge.value.toFixed(1) + ' yrs' : '—'],
    ['Sort Order',             label],
    ['Total Employees',        sortedAgeEmployees.value.length],
  ]
  const headers = ['Employee ID', 'First Name', 'Last Name', 'Age', 'Date of Birth', 'Department', 'Salary', 'Status']
  const rows = sortedAgeEmployees.value.map(emp => [
    emp.employeeId,
    emp.firstName,
    emp.lastName,
    emp.age,
    formatDate(emp.dateOfBirth),
    emp.departmentName,
    formatCurrency(emp.salary),
    emp.active ? 'Active' : 'Inactive',
  ])
  downloadCSV(`Age_Report_${label.replace(/ /g, '_')}_${new Date().toISOString().slice(0, 10)}.csv`, headers, rows, statsRows)
}

async function exportAgePDF() {
  const label = ageSortOrder.value === 'asc' ? 'Youngest First' : 'Oldest First'
  const headers = ['Employee ID', 'Name', 'Age', 'Date of Birth', 'Department', 'Salary', 'Status']
  const rows = sortedAgeEmployees.value.map(emp => [
    emp.employeeId,
    `${emp.firstName} ${emp.lastName}`,
    emp.age,
    formatDate(emp.dateOfBirth),
    emp.departmentName,
    formatCurrency(emp.salary),
    emp.active ? 'Active' : 'Inactive',
  ])
  const statsRows = [
    ['Overall Average Salary', formatCurrency(overallAvgSalary.value)],
    ['Overall Average Age',    overallAvgAge.value ? overallAvgAge.value.toFixed(1) + ' yrs' : '—'],
    ['Sort Order',             label],
    ['Total Employees',        String(sortedAgeEmployees.value.length)],
  ]
  const colWidths = {
    0: { cellWidth: 30 },  // Employee ID
    1: { cellWidth: 45 },  // Name
    2: { cellWidth: 15 },  // Age
    3: { cellWidth: 30 },  // Date of Birth
    4: { cellWidth: 45 },  // Department
    5: { cellWidth: 38 },  // Salary
    6: { cellWidth: 20 },  // Status
  }
  await downloadPDF('Age Report', label, headers, rows, statsRows, colWidths)
}

// ── Helpers ──
function formatCurrency(value) {
  if (value === null || value === undefined) return '—'
  return new Intl.NumberFormat('en-PH', { currency: 'PHP' }).format(value)
}

function formatDate(dateStr) {
  if (!dateStr) return '—'
  const date = new Date(dateStr)
  return date.toLocaleDateString('en-PH', { year: 'numeric', month: 'long', day: 'numeric' })
}
</script>

<style scoped>
.inactive-row {
  opacity: 0.4;
}
</style>