<template>
  <div class="page-container">

    <div class="page-header">
      <div>
        <h1 class="page-title">Dashboard</h1>
      </div>
    </div>

    <!-- Stat Cards -->
    <v-row class="mb-6">
      <v-col cols="12" sm="6" md="3">
        <div class="stat-card">
          <div class="stat-accent" style="background: #2563EB" />
          <div class="stat-body">
            <p class="stat-label">Total Employees</p>
            <p class="stat-value">{{ loading ? '—' : stats.totalEmployees }}</p>
          </div>
          <v-icon class="stat-icon" color="#2563EB" size="28">mdi-account-group-outline</v-icon>
        </div>
      </v-col>
      <v-col cols="12" sm="6" md="3">
        <div class="stat-card">
          <div class="stat-accent" style="background: #16A34A" />
          <div class="stat-body">
            <p class="stat-label">Active Employees</p>
            <p class="stat-value" style="color: #16A34A">{{ loading ? '—' : stats.activeEmployees }}</p>
          </div>
          <v-icon class="stat-icon" color="#16A34A" size="28">mdi-account-check-outline</v-icon>
        </div>
      </v-col>
      <v-col cols="12" sm="6" md="3">
        <div class="stat-card">
          <div class="stat-accent" style="background: #DC2626" />
          <div class="stat-body">
            <p class="stat-label">Inactive Employees</p>
            <p class="stat-value" style="color: #DC2626">{{ loading ? '—' : stats.inactiveEmployees }}</p>
          </div>
          <v-icon class="stat-icon" color="#DC2626" size="28">mdi-account-off-outline</v-icon>
        </div>
      </v-col>
      <v-col cols="12" sm="6" md="3">
        <div class="stat-card">
          <div class="stat-accent" style="background: #7C3AED" />
          <div class="stat-body">
            <p class="stat-label">Total Departments</p>
            <p class="stat-value" style="color: #7C3AED">{{ loading ? '—' : stats.totalDepartments }}</p>
          </div>
          <v-icon class="stat-icon" color="#7C3AED" size="28">mdi-domain</v-icon>
        </div>
      </v-col>
    </v-row>
    
    
    <!-- Quick Info + Chart -->
    <v-row>
      <v-col cols="12" md="4">
        <v-row>
          <v-col cols="12">
            <div class="info-card">
              <p class="info-label">Average Salary</p>
              <p class="info-value">{{ loading ? '—' : formatCurrency(stats.avgSalary) }}</p>
              <p class="info-sub">Across all active employees</p>
            </div>
          </v-col>
          <v-col cols="12">
            <div class="info-card">
              <p class="info-label">Average Age</p>
              <p class="info-value">{{ loading ? '—' : stats.avgAge ? stats.avgAge.toFixed(1) + ' yrs' : '—' }}</p>
              <p class="info-sub">Across all active employees</p>
            </div>
          </v-col>
          <v-col cols="12">
            <div class="info-card">
              <p class="info-label">Active Users</p>
              <p class="info-value" style="color: #0891B2;">{{ loading ? '—' : stats.activeUsers }}</p>
              <p class="info-sub">Currently active system accounts</p>
            </div>
          </v-col>
          <v-col cols="12">
            <div class="info-card">
              <p class="info-label">Inactive Users</p>
              <p class="info-value" style="color: #D97706;">{{ loading ? '—' : stats.inactiveUsers }}</p>
              <p class="info-sub">Deactivated system accounts</p>
            </div>
          </v-col>
        </v-row>
      </v-col>

      <v-col cols="12" md="8">
        <div class="chart-card">
          <p class="chart-title">Active Employees per Department</p>
          <div v-if="loading" class="chart-loading">
            <v-progress-circular indeterminate color="#2563EB" size="32" width="3" />
          </div>
          <canvas v-else ref="barChartRef" />
        </div>
      </v-col>
    </v-row>
  </div>
</template>

<script setup>
  import { ref, reactive, onMounted, nextTick } from 'vue'
  import { api } from '@/services/api'

  const loading     = ref(true)
  const barChartRef = ref(null)
  let barChartInstance = null

  const stats = reactive({
    totalEmployees: 0, activeEmployees: 0,
    inactiveEmployees: 0, totalDepartments: 0,
    avgSalary: null, avgAge: null,
    activeUsers: 0, inactiveUsers: 0, 
  })

  onMounted(async () => { await fetchDashboardData() })

  async function fetchDashboardData() {
    loading.value = true
    try {
      const [allEmployees, departments, avgSalary, avgAge, allUsers] = await Promise.all([
        api.get('/employees/search-filter?page=0&size=1000', true),
        api.get('/departments', true),
        api.get('/employees/stats/average-salary', true),
        api.get('/employees/stats/average-age', true),
        api.get('/users', true),
      ])

      const employees = allEmployees.content
      stats.totalEmployees    = allEmployees.totalElements
      stats.activeEmployees   = employees.filter(e => e.active).length
      stats.inactiveEmployees = employees.filter(e => !e.active).length
      stats.totalDepartments  = departments.length
      stats.avgSalary         = avgSalary
      stats.avgAge            = avgAge
      stats.activeUsers       = allUsers.filter(u => u.active).length 
      stats.inactiveUsers     = allUsers.filter(u => !u.active).length 

      const activeDepts = departments.filter(d => d.active)
      const deptCounts  = activeDepts.map(dept => ({
        name:  dept.name,
        count: employees.filter(e => e.departmentName === dept.name && e.active).length,
      }))

      await nextTick()
      renderBarChart(deptCounts)
    } catch (err) {
      console.error('Failed to load dashboard data', err)
    } finally {
      loading.value = false
    }
  }

  async function renderBarChart(deptCounts) {
    const { Chart, registerables } = await import('chart.js')
    Chart.register(...registerables)
    if (barChartInstance) barChartInstance.destroy()

    barChartInstance = new Chart(barChartRef.value, {
      type: 'bar',
      data: {
        labels: deptCounts.map(d => d.name),
        datasets: [{
          label: 'Active Employees',
          data: deptCounts.map(d => d.count),
          backgroundColor: 'rgba(37, 99, 235, 0.85)',
          borderRadius: 5,
          borderSkipped: false,
        }],
      },
      options: {
        responsive: true,
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: '#0F172A',
            titleFont: { family: 'Plus Jakarta Sans', size: 12 },
            bodyFont: { family: 'DM Sans', size: 12 },
            callbacks: { label: ctx => ` ${ctx.parsed.y} employee${ctx.parsed.y !== 1 ? 's' : ''}` },
          },
        },
        scales: {
          y: {
            beginAtZero: true,
            ticks: { stepSize: 1, font: { family: 'DM Sans', size: 11 }, color: '#94A3B8' },
            grid: { color: '#F1F5F9' },
            border: { display: false },
          },
          x: {
            grid: { display: false },
            ticks: { font: { family: 'DM Sans', size: 11 }, color: '#64748B' },
            border: { display: false },
          },
        },
      },
    })
  }

  function formatCurrency(value) {
    if (!value) return '—'
    return new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP' }).format(value)
  }
</script>

<style scoped>
  .stat-card {
    background: white;
    border: 1px solid #E2E8F0;
    border-radius: 10px;
    padding: 20px;
    display: flex;
    align-items: center;
    gap: 16px;
    position: relative;
    overflow: hidden;
  }

  .stat-accent {
    position: absolute;
    left: 0;
    top: 0;
    bottom: 0;
    width: 4px;
    border-radius: 10px 0 0 10px;
  }

  .stat-body {
    flex: 1;
    padding-left: 4px;
  }

  .stat-label {
    font-size: 0.78rem;
    color: #64748B;
    font-weight: 500;
    margin: 0 0 4px;
  }

  .stat-value {
    font-family: 'Plus Jakarta Sans', sans-serif;
    font-size: 1.75rem;
    font-weight: 700;
    color: #0F172A;
    margin: 0;
    line-height: 1;
  }

  .stat-icon {
    opacity: 0.2;
    flex-shrink: 0;
  }

  .info-card {
    background: white;
    border: 1px solid #E2E8F0;
    border-radius: 10px;
    padding: 22px 24px;
  }

  .info-label {
    font-size: 0.72rem;
    color: #64748B;
    font-weight: 600;
    margin: 0 0 6px;
    text-transform: uppercase;
    letter-spacing: 0.5px;
  }

  .info-value {
    font-family: 'Plus Jakarta Sans', sans-serif;
    font-size: 1.6rem;
    font-weight: 700;
    color: #0F172A;
    margin: 0 0 4px;
  }

  .info-sub {
    font-size: 0.75rem;
    color: #94A3B8;
    margin: 0;
  }

  .chart-card {
    background: white;
    border: 1px solid #E2E8F0;
    border-radius: 10px;
    padding: 24px;
    height: 100%;
  }

  .chart-title {
    font-family: 'Plus Jakarta Sans', sans-serif;
    font-size: 0.9rem;
    font-weight: 600;
    color: #0F172A;
    margin: 0 0 20px;
  }

  .chart-loading {
    display: flex;
    justify-content: center;
    align-items: center;
    height: 200px;
  }
</style>