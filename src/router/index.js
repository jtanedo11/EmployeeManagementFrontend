import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import LoginView from '../views/LoginView.vue'
import DepartmentView from '../views/DepartmentView.vue'
import UserView from '../views/UserView.vue'
import EmployeeView from '../views/EmployeeView.vue'
import ReportView from '@/views/ReportView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', name: 'home', component: HomeView, meta: { requiresAuth: true }},
    { path: '/login', name: 'login', component: LoginView },
    { path: '/department', name: 'department', component: DepartmentView, meta: { requiresAuth: true } },
    { path: '/users', name: 'users', component: UserView, meta: { requiresAuth: true } },
    { path: '/employees', name: 'employees', component: EmployeeView, meta: { requiresAuth: true } },
    { path: '/reports', name: 'reports', component: ReportView, meta: { requiresAuth: true }}

  ],
})

router.beforeEach((to) => {
  const token = localStorage.getItem('token')
  const role  = localStorage.getItem('role')

  if (to.meta.requiresAuth && !token) {
    return '/login'
  }

  if (to.meta.requiresAdmin && role !== 'admin') {
    return '/'
  }

  // Redirect logged-in users away from login/register
  if ((to.path === '/login' || to.path === '/register') && token) {
    return role === 'admin' ? '/admin' : '/'
  }
})

export default router