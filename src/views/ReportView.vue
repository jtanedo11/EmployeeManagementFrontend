<template>
  <div class="page-container">

    <!-- Page Header -->
    <div class="page-header">
      <div>
        <h1 class="page-title">Reports</h1>
      </div>
    </div>

    <!-- Tabs -->
    <v-tabs v-model="activeTab" color="primary" class="mb-6" density="compact">
      <v-tab value="department">By Department</v-tab>
      <v-tab value="age">By Age</v-tab>
    </v-tabs>

    <v-tabs-window v-model="activeTab">

      <!-- Tab 1: By Department -->
      <v-tabs-window-item value="department">

        <!-- Filter + Export -->
        <div class="filter-bar mb-6">
          <v-select
            v-model="selectedDepartment"
            :items="departments"
            item-title="name"
            item-value="id"
            placeholder="All Departments"
            prepend-inner-icon="mdi-office-building-outline"
            variant="outlined"
            density="compact"
            hide-details
            clearable
            style="max-width: 300px;"
            @update:model-value="onDepartmentChange"
          />
          <v-select
            v-model="deptStatusFilter"
            :items="statusOptions"
            placeholder="All Status"
            prepend-inner-icon="mdi-account-filter-outline"
            variant="outlined"
            density="compact"
            hide-details
            clearable
            style="max-width: 180px;"
            @update:model-value="onDeptStatusChange"
          />
          <v-btn
            variant="outlined"
            density="compact"
            prepend-icon="mdi-file-delimited-outline"
            style="font-size: 0.8rem; font-weight: 600; height: 40px; flex-shrink: 0; margin-left: auto;"
            @click="exportDeptCSV"
          >
            Export CSV
          </v-btn>
          <v-btn
            variant="outlined"
            density="compact"
            color="error"
            prepend-icon="mdi-file-pdf-box"
            style="font-size: 0.8rem; font-weight: 600; height: 40px; flex-shrink: 0;"
            @click="exportDeptPDF"
          >
            Export PDF
          </v-btn>
        </div>

        <!-- Stats Cards -->
        <v-row class="mb-6" dense>
          <v-col cols="12" sm="6">
            <div style="background: white; border: 1px solid var(--border); border-radius: 10px; padding: 20px;">
              <p class="detail-label">Average Salary</p>
              <p v-if="loadingStats" style="margin: 6px 0 4px;">
                <v-progress-circular indeterminate size="20" width="2" color="primary" />
              </p>
              <p v-else style="font-family: 'Plus Jakarta Sans', sans-serif; font-size: 1.35rem; font-weight: 700; color: var(--text-primary); margin: 6px 0 4px;">
                {{ formatCurrency(avgSalary) }}
              </p>
              <p class="detail-label" style="text-transform: none; letter-spacing: 0;">
                {{ selectedDepartment ? selectedDepartmentName : 'All Departments' }}
              </p>
            </div>
          </v-col>
          <v-col cols="12" sm="6">
            <div style="background: white; border: 1px solid var(--border); border-radius: 10px; padding: 20px;">
              <p class="detail-label">Average Age</p>
              <p v-if="loadingStats" style="margin: 6px 0 4px;">
                <v-progress-circular indeterminate size="20" width="2" color="primary" />
              </p>
              <p v-else style="font-family: 'Plus Jakarta Sans', sans-serif; font-size: 1.35rem; font-weight: 700; color: var(--text-primary); margin: 6px 0 4px;">
                {{ avgAge ? avgAge.toFixed(1) + ' yrs' : '—' }}
              </p>
              <p class="detail-label" style="text-transform: none; letter-spacing: 0;">
                {{ selectedDepartment ? selectedDepartmentName : 'All Departments' }}
              </p>
            </div>
          </v-col>
        </v-row>

        <!-- Table Card -->
        <div class="table-card">
          <div class="table-meta">
            <span class="table-count">
              {{ deptTotalElements }} employee{{ deptTotalElements !== 1 ? 's' : '' }} found
            </span>
          </div>

          <v-progress-linear :active="loadingDeptEmployees" indeterminate color="primary" height="2" />

          <v-table class="sys-table">
            <thead>
              <tr>
                <th>Employee ID</th>
                <th>Name</th>
                <th class="d-none d-sm-table-cell">Age</th>
                <th class="d-none d-md-table-cell">Department</th>
                <th class="d-none d-sm-table-cell">Salary</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              <tr v-if="deptEmployees.length === 0 && !loadingDeptEmployees">
                <td colspan="6" class="empty-row">No employees found.</td>
              </tr>
              <tr v-for="emp in deptEmployees" :key="emp.employeeId" :class="{ 'inactive-row': !emp.active }">
                <td>{{ emp.employeeId }}</td>
                <td>
                  <div style="font-weight: 500;">{{ emp.fullName }}</div>
                  <div class="d-sm-none" style="font-size: 0.75rem; color: var(--text-muted); margin-top: 2px;">
                    {{ emp.departmentName }} · {{ emp.age }} yrs
                  </div>
                </td>
                <td class="d-none d-sm-table-cell">{{ emp.age }}</td>
                <td class="d-none d-md-table-cell">{{ emp.departmentName }}</td>
                <td class="d-none d-sm-table-cell">{{ formatCurrency(emp.salary) }}</td>
                <td>
                  <span class="status-badge" :class="emp.active ? 'status-active' : 'status-inactive'">
                    {{ emp.active ? 'Active' : 'Inactive' }}
                  </span>
                </td>
              </tr>
            </tbody>
          </v-table>

          <div v-if="deptTotalPages > 1" class="table-pagination">
            <v-pagination
              v-model="deptPage"
              :length="deptTotalPages"
              :total-visible="5"
              color="primary"
              density="compact"
              @update:model-value="fetchDeptEmployees"
            />
          </div>
        </div>

      </v-tabs-window-item>

      <!-- Tab 2: By Age -->
      <v-tabs-window-item value="age">

        <!-- Sort + Export -->
        <div class="filter-bar mb-6">
          <v-btn-toggle
            v-model="ageSortOrder"
            color="primary"
            mandatory
            variant="outlined"
            density="compact"
            style="flex-shrink: 0;"
            @update:model-value="onAgeSortChange"
          >
            <v-btn value="asc" style="font-size: 0.8rem;">
              <v-icon start size="16">mdi-sort-ascending</v-icon>
              Youngest First
            </v-btn>
            <v-btn value="desc" style="font-size: 0.8rem;">
              <v-icon start size="16">mdi-sort-descending</v-icon>
              Oldest First
            </v-btn>
          </v-btn-toggle>
          <v-text-field
            v-model.number="ageMinAge"
            placeholder="Min Age"
            prepend-inner-icon="mdi-account-arrow-down-outline"
            variant="outlined"
            hide-details
            clearable
            density="compact"
            type="number"
            style="max-width: 160px;"
            @update:model-value="onAgeMinMaxChange"
          />
          <v-text-field
            v-model.number="ageMaxAge"
            placeholder="Max Age"
            prepend-inner-icon="mdi-account-arrow-up-outline"
            variant="outlined"
            hide-details
            clearable
            density="compact"
            type="number"
            style="max-width: 160px;"
            @update:model-value="onAgeMinMaxChange"
          />
          <v-select
            v-model="ageStatusFilter"
            :items="statusOptions"
            placeholder="All Status"
            prepend-inner-icon="mdi-account-filter-outline"
            variant="outlined"
            density="compact"
            hide-details
            clearable
            style="max-width: 180px;"
            @update:model-value="onAgeStatusChange"
          />
          <v-btn
            variant="outlined"
            density="compact"
            prepend-icon="mdi-file-delimited-outline"
            style="font-size: 0.8rem; font-weight: 600; height: 40px; flex-shrink: 0; margin-left: auto;"
            @click="exportAgeCSV"
          >
            Export CSV
          </v-btn>
          <v-btn
            variant="outlined"
            density="compact"
            color="error"
            prepend-icon="mdi-file-pdf-box"
            style="font-size: 0.8rem; font-weight: 600; height: 40px; flex-shrink: 0;"
            @click="exportAgePDF"
          >
            Export PDF
          </v-btn>
        </div>

        <!-- Stats Cards -->
        <v-row class="mb-6" dense>
          <v-col cols="12" sm="6">
            <div style="background: white; border: 1px solid var(--border); border-radius: 10px; padding: 20px;">
              <p class="detail-label">Overall Average Salary</p>
              <p v-if="loadingOverallStats" style="margin: 6px 0 4px;">
                <v-progress-circular indeterminate size="20" width="2" color="primary" />
              </p>
              <p v-else style="font-family: 'Plus Jakarta Sans', sans-serif; font-size: 1.35rem; font-weight: 700; color: var(--text-primary); margin: 6px 0 4px;">
                {{ formatCurrency(overallAvgSalary) }}
              </p>
              <p class="detail-label" style="text-transform: none; letter-spacing: 0;">All Departments</p>
            </div>
          </v-col>
          <v-col cols="12" sm="6">
            <div style="background: white; border: 1px solid var(--border); border-radius: 10px; padding: 20px;">
              <p class="detail-label">Overall Average Age</p>
              <p v-if="loadingOverallStats" style="margin: 6px 0 4px;">
                <v-progress-circular indeterminate size="20" width="2" color="primary" />
              </p>
              <p v-else style="font-family: 'Plus Jakarta Sans', sans-serif; font-size: 1.35rem; font-weight: 700; color: var(--text-primary); margin: 6px 0 4px;">
                {{ overallAvgAge ? overallAvgAge.toFixed(1) + ' yrs' : '—' }}
              </p>
              <p class="detail-label" style="text-transform: none; letter-spacing: 0;">All Departments</p>
            </div>
          </v-col>
        </v-row>

        <!-- Table Card -->
        <div class="table-card">
          <div class="table-meta">
            <span class="table-count">
              {{ ageTotalElements }} employee{{ ageTotalElements !== 1 ? 's' : '' }} found
            </span>
          </div>

          <v-progress-linear :active="loadingAgeEmployees" indeterminate color="primary" height="2" />

          <v-table class="sys-table">
            <thead>
              <tr>
                <th>Employee ID</th>
                <th>Name</th>
                <th>Age</th>
                <th class="d-none d-sm-table-cell">Date of Birth</th>
                <th class="d-none d-md-table-cell">Department</th>
                <th class="d-none d-sm-table-cell">Salary</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              <tr v-if="ageEmployees.length === 0 && !loadingAgeEmployees">
                <td colspan="7" class="empty-row">No employees found.</td>
              </tr>
              <tr v-for="emp in ageEmployees" :key="emp.employeeId" :class="{ 'inactive-row': !emp.active }">
                <td>{{ emp.employeeId }}</td>
                <td>
                  <div style="font-weight: 500;">{{ emp.fullName }}</div>
                  <div class="d-md-none" style="font-size: 0.75rem; color: var(--text-muted); margin-top: 2px;">
                    {{ emp.departmentName }}
                  </div>
                </td>
                <td>{{ emp.age }}</td>
                <td class="d-none d-sm-table-cell">{{ formatDate(emp.dateOfBirth) }}</td>
                <td class="d-none d-md-table-cell">{{ emp.departmentName }}</td>
                <td class="d-none d-sm-table-cell">{{ formatCurrency(emp.salary) }}</td>
                <td>
                  <span class="status-badge" :class="emp.active ? 'status-active' : 'status-inactive'">
                    {{ emp.active ? 'Active' : 'Inactive' }}
                  </span>
                </td>
              </tr>
            </tbody>
          </v-table>

          <div v-if="ageTotalPages > 1" class="table-pagination">
            <v-pagination
              v-model="agePage"
              :length="ageTotalPages"
              :total-visible="5"
              color="primary"
              density="compact"
              @update:model-value="fetchAgeEmployees"
            />
          </div>
        </div>

      </v-tabs-window-item>

    </v-tabs-window>

  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { api } from '@/services/api'

// Tabs
const activeTab = ref('department')

// Shared
const statusOptions = ['Active', 'Inactive']

// Department Tab
const departments          = ref([])
const selectedDepartment   = ref(null)
const deptStatusFilter     = ref(null)
const deptEmployees        = ref([])
const deptPage             = ref(1)
const deptTotalPages       = ref(0)
const deptTotalElements    = ref(0)
const avgSalary            = ref(null)
const avgAge               = ref(null)
const loadingStats         = ref(false)
const loadingDeptEmployees = ref(false)

const selectedDepartmentName = computed(() => {
  if (!selectedDepartment.value) return ''
  return departments.value.find(d => d.id === selectedDepartment.value)?.name || ''
})

// Age Tab
const ageEmployees        = ref([])
const ageStatusFilter     = ref(null)
const agePage             = ref(1)
const ageTotalPages       = ref(0)
const ageTotalElements    = ref(0)
const ageSortOrder        = ref('asc')
const overallAvgSalary    = ref(null)
const overallAvgAge       = ref(null)
const loadingAgeEmployees = ref(false)
const loadingOverallStats = ref(false)
const ageMinAge           = ref(null)
const ageMaxAge           = ref(null)

// Lifecycle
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

  // Fetch
  
  // Load all active departments
  async function fetchDepartments() {
    try {
      const data = await api.get('/departments', true)
      departments.value = data.filter(d => d.active)
    } catch (err) {
      console.error('Failed to load departments', err)
    }
  }

  // Average Salary / Age for department
  async function fetchStats() {
    loadingStats.value = true
    try {
      const params = new URLSearchParams()
    
      if (selectedDepartment.value) params.append('departmentId', selectedDepartment.value)
      if (deptStatusFilter.value === 'Active')   params.append('active', true)
      if (deptStatusFilter.value === 'Inactive') params.append('active', false)

      const query = params.toString() ? `?${params.toString()}` : ''

      const [salary, age] = await Promise.all([
        api.get(`/employees/stats/average-salary${query}`, true),
        api.get(`/employees/stats/average-age${query}`, true),
      ])
      avgSalary.value = salary
      avgAge.value    = age
    } catch (err) {
      console.error('Failed to load stats', err)
    } finally {
      loadingStats.value = false
    }
  }

  // Paginated employee table for department tab 
  async function fetchDeptEmployees() {
    loadingDeptEmployees.value = true
    try {
      const activeParam = deptStatusFilter.value === 'Active'   ? '&active=true'
                        : deptStatusFilter.value === 'Inactive' ? '&active=false' : ''

      if (selectedDepartment.value) {
        const data = await api.get(
          `/employees/report/department/${selectedDepartment.value}/paged?page=${deptPage.value - 1}&size=5${activeParam}`,
          true
        )
        deptEmployees.value     = data.content
        deptTotalPages.value    = data.totalPages
        deptTotalElements.value = data.totalElements
      } else {
        const data = await api.get(
          `/employees/search-filter?page=${deptPage.value - 1}&size=5${activeParam}`,
          true
        )
        deptEmployees.value     = data.content
        deptTotalPages.value    = data.totalPages
        deptTotalElements.value = data.totalElements
      }
    } catch (err) {
      console.error('Failed to load department employees', err)
    } finally {
      loadingDeptEmployees.value = false
    }
  }

  // Paginated employee table for age
  async function fetchAgeEmployees() {
    loadingAgeEmployees.value = true
    try {
      const params = new URLSearchParams()
      params.append('page', agePage.value - 1)
      params.append('size', 5)
      params.append('sort', ageSortOrder.value)
      if (ageStatusFilter.value === 'Active')   params.append('active', true)
      if (ageStatusFilter.value === 'Inactive') params.append('active', false)
      if (ageMinAge.value)                      params.append('minAge', ageMinAge.value)
      if (ageMaxAge.value)                      params.append('maxAge', ageMaxAge.value)

      const data = await api.get(`/employees/report/age/paged?${params.toString()}`, true)
      ageEmployees.value     = data.content
      ageTotalPages.value    = data.totalPages
      ageTotalElements.value = data.totalElements
    } catch (err) {
      console.error('Failed to load age report', err)
    } finally {
      loadingAgeEmployees.value = false
    }
  }

  // Average salary / age for age tab
  async function fetchOverallStats() {
    loadingOverallStats.value = true
    try {
      const params = new URLSearchParams()
      if (ageMinAge.value) params.append('minAge', ageMinAge.value)
      if (ageMaxAge.value) params.append('maxAge', ageMaxAge.value)
      if (ageStatusFilter.value === 'Active')     params.append('active', true)  
      if (ageStatusFilter.value === 'Inactive')   params.append('active', false)
      const query = params.toString() ? `?${params.toString()}` : ''
      const [salary, age] = await Promise.all([
        api.get(`/employees/stats/average-salary${query}`, true),
        api.get(`/employees/stats/average-age${query}`, true),
      ])
      overallAvgSalary.value = salary
      overallAvgAge.value    = age
    } catch (err) {
      console.error('Failed to load overall stats', err)
    } finally {
      loadingOverallStats.value = false
    }
  } 

  // Filter handlers 
  function onDepartmentChange() {
    deptPage.value = 1
    fetchStats()
    fetchDeptEmployees()
  }

  function onDeptStatusChange() {
    deptPage.value = 1
    fetchStats()
    fetchDeptEmployees()
  }

  function onAgeSortChange() {
    agePage.value = 1
    fetchAgeEmployees()
  }

  function onAgeStatusChange() {
    agePage.value = 1
    fetchAgeEmployees()
    fetchOverallStats()
  }

  function onAgeMinMaxChange() {
    agePage.value = 1
    fetchAgeEmployees()
    fetchOverallStats()
  }

  // Export Helpers
  async function fetchAllDeptEmployeesForExport() {
    const params = new URLSearchParams()
    params.append('page', 0)
    params.append('size', 10000)
    if (deptStatusFilter.value === 'Active')   params.append('active', true)
    if (deptStatusFilter.value === 'Inactive') params.append('active', false)

    if (selectedDepartment.value) {
      const data = await api.get(
        `/employees/report/department/${selectedDepartment.value}/paged?${params.toString()}`,
        true
      )
      return data.content
    } else {
      const data = await api.get(
        `/employees/search-filter?${params.toString()}`,
        true
      )
      return data.content
    }
  }

  async function fetchAllAgeEmployeesForExport() {
    const params = new URLSearchParams()
    params.append('page', 0)
    params.append('size', 10000)
    params.append('sort', ageSortOrder.value)
    if (ageStatusFilter.value === 'Active')   params.append('active', true)
    if (ageStatusFilter.value === 'Inactive') params.append('active', false)
    if (ageMinAge.value)                      params.append('minAge', ageMinAge.value)
    if (ageMaxAge.value)                      params.append('maxAge', ageMaxAge.value)

    const data = await api.get(`/employees/report/age/paged?${params.toString()}`, true)
    return data.content
  }

  // CSV Export
  function downloadCSV(filename, headers, rows, statsRows) {
    const lines = []
    
    // Stats
    if (statsRows.length > 0) {
      statsRows.forEach(([label, value]) => lines.push(`"${label}","${value}"`))
      lines.push('')
    }

    // Headers
    lines.push(headers.map(h => `"${h}"`).join(','))

    // Employees
    rows.forEach(row => lines.push(row.map(cell => `"${cell ?? ''}"`).join(',')))

    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' })
    const url  = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href     = url
    link.download = filename
    link.click()
    URL.revokeObjectURL(url)
  }

  // PDF Export
  async function downloadPDF(title, subtitle, headers, rows, statsRows, colWidths) {
    
    // Lazy load
    const { default: jsPDF }     = await import('jspdf')
    const { default: autoTable } = await import('jspdf-autotable')
    const doc = new jsPDF({ orientation: 'landscape' })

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
        headStyles: { fillColor: [15, 23, 42], fontStyle: 'bold' },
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
      headStyles: { fillColor: [15, 23, 42], fontStyle: 'bold' },
      styles: { fontSize: 9, overflow: 'linebreak' },
      columnStyles: colWidths,
      margin: { left: 14, right: 14 },
    })

    doc.save(`${title.replace(/ /g, '_')}_${new Date().toISOString().slice(0, 10)}.pdf`)
  }

  // Department Exports
  async function exportDeptCSV() {
    const label        = selectedDepartment.value ? selectedDepartmentName.value : 'All Departments'
    const allEmployees = await fetchAllDeptEmployeesForExport()
    const statsRows = [
      ['Average Salary',  formatSalaryPDF(avgSalary.value)],
      ['Average Age',     avgAge.value ? avgAge.value.toFixed(1) + ' yrs' : '—'],
      ['Department',      label],
      ['Total Employees', deptTotalElements.value],
    ]
    const headers = ['Employee ID', 'First Name', 'Last Name', 'Age', 'Date of Birth', 'Department', 'Salary', 'Status']
    const rows    = allEmployees.map(emp => [
      emp.employeeId, emp.firstName, emp.lastName, emp.age, formatDate(emp.dateOfBirth),
      emp.departmentName, formatSalaryPDF(emp.salary), emp.active ? 'Active' : 'Inactive',
    ])
    downloadCSV(`Department_Report_${label}_${new Date().toISOString().slice(0, 10)}.csv`, headers, rows, statsRows)
  }

  async function exportDeptPDF() {
    const label        = selectedDepartment.value ? selectedDepartmentName.value : 'All Departments'
    const allEmployees = await fetchAllDeptEmployeesForExport()
    const headers      = ['Employee ID', 'Name', 'Age', 'Date of Birth', 'Department', 'Salary', 'Status']
    const rows         = allEmployees.map(emp => [
      emp.employeeId, emp.fullName, emp.age, formatDate(emp.dateOfBirth),
      emp.departmentName, formatSalaryPDF(emp.salary), emp.active ? 'Active' : 'Inactive',
    ])
    const statsRows = [
      ['Average Salary',  formatSalaryPDF(avgSalary.value)],
      ['Average Age',     avgAge.value ? avgAge.value.toFixed(1) + ' yrs' : '—'],
      ['Department',      label],
      ['Total Employees', String(deptTotalElements.value)],
    ]
    const colWidths = {
      0: { cellWidth: 30 },  // Employee ID
      1: { cellWidth: 45 },  // Name
      2: { cellWidth: 15 },  // Age
      3: { cellWidth: 40 },  // Date of Birth
      4: { cellWidth: 45 },  // Department
      5: { cellWidth: 38 },  // Salary
      6: { cellWidth: 20 },  // Status
    }
    await downloadPDF('Department Report', label, headers, rows, statsRows, colWidths)
  }

  // Age Exports
  async function exportAgeCSV() {
    const label        = ageSortOrder.value === 'asc' ? 'Youngest First' : 'Oldest First'
    const allEmployees = await fetchAllAgeEmployeesForExport()
    const statsRows = [
      ['Average Salary', formatSalaryPDF(overallAvgSalary.value)],
      ['Average Age',    overallAvgAge.value ? overallAvgAge.value.toFixed(1) + ' yrs' : '—'],
      ['Sort Order',     label],
      ['Total Employees', ageTotalElements.value],
    ]
    const headers = ['Employee ID', 'First Name', 'Last Name', 'Age', 'Date of Birth', 'Department', 'Salary', 'Status']
    const rows    = allEmployees.map(emp => [
      emp.employeeId, emp.firstName, emp.lastName, emp.age,
      formatDate(emp.dateOfBirth), emp.departmentName, formatSalaryPDF(emp.salary), emp.active ? 'Active' : 'Inactive',
    ])
    downloadCSV(`Age_Report_${label.replace(/ /g, '_')}_${new Date().toISOString().slice(0, 10)}.csv`, headers, rows, statsRows)
  }

  async function exportAgePDF() {
    const label        = ageSortOrder.value === 'asc' ? 'Youngest First' : 'Oldest First'
    const allEmployees = await fetchAllAgeEmployeesForExport()
    const headers      = ['Employee ID', 'Name', 'Age', 'Date of Birth', 'Department', 'Salary', 'Status']
    const rows         = allEmployees.map(emp => [
      emp.employeeId, emp.fullName, emp.age,
      formatDate(emp.dateOfBirth), emp.departmentName, formatSalaryPDF(emp.salary), emp.active ? 'Active' : 'Inactive',
    ])
    const statsRows = [
      ['Average Salary',  formatSalaryPDF(overallAvgSalary.value)],
      ['Average Age',     overallAvgAge.value ? overallAvgAge.value.toFixed(1) + ' yrs' : '—'],
      ['Sort Order',      label],
      ['Total Employees', String(ageTotalElements.value)],
    ]
    const colWidths = {
      0: { cellWidth: 30 }, 1: { cellWidth: 45 }, 2: { cellWidth: 15 },
      3: { cellWidth: 30 }, 4: { cellWidth: 45 }, 5: { cellWidth: 38 }, 6: { cellWidth: 20 },
    }
    await downloadPDF('Age Report', label, headers, rows, statsRows, colWidths)
  }

  // Helpers
  function formatCurrency(value) {
    if (value === null || value === undefined) return '—'
    return new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP' }).format(value)
  }

  function formatSalaryPDF(value) {
    if (value === null || value === undefined) return '—'
    return 'PHP ' + new Intl.NumberFormat('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(value)
  }

  function formatDate(dateStr) {
    if (!dateStr) return '—'
    return new Date(dateStr).toLocaleDateString('en-PH', { year: 'numeric', month: 'long', day: 'numeric' })
  }
</script>

<style scoped>
.inactive-row td { opacity: 0.4; }
</style>