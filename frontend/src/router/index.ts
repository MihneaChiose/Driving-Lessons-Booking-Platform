import { createRouter, createWebHistory } from 'vue-router'

type UserRole = 'student' | 'instructor'

const routes = [
  { path: '/', redirect: '/login' },

  { path: '/login', component: () => import('../views/LoginView.vue') },
  { path: '/register', component: () => import('../views/RegisterView.vue') },

  // Student
  {
    path: '/student/schools',
    component: () => import('../views/student/StudentSchoolsView.vue'),
    beforeEnter: userRoleGuard(['student'])
  },
  {
    path: '/student/schools/:schoolId/instructors',
    component: () => import('../views/student/StudentSchoolInstructorsView.vue'),
    beforeEnter: userRoleGuard(['student'])
  },

  // Instructor
  {
    path: '/instructor',
    component: () => import('../views/instructor/InstructorDashboardView.vue'),
    beforeEnter: userRoleGuard(['instructor'])
  },

  // School admin
  {
    path: '/school',
    component: () => import('../views/school/SchoolDashboardView.vue'),
    beforeEnter: schoolAccountGuard()
  },

  // Fallback
  { path: '/:pathMatch(.*)*', redirect: '/login' }
]

function isUserRole(role: string | null): role is UserRole {
  return role === 'student' || role === 'instructor'
}

// Pentru utilizatorii din tabela users
function userRoleGuard(roles: readonly UserRole[]) {
  return () => {
    const token = localStorage.getItem('token')
    const role = localStorage.getItem('userRole')
    const accountType = localStorage.getItem('accountType') || 'user'

    if (!token) return '/login'
    if (accountType !== 'user') return '/login'
    if (!isUserRole(role) || !roles.includes(role)) {
      return '/login'
    }

    return true
  }
}

// Pentru conturile scolilor
function schoolAccountGuard() {
  return () => {
    const token = localStorage.getItem('token')
    const accountType = localStorage.getItem('accountType')
    const role = localStorage.getItem('userRole')

    if (!token) return '/login'
    if (accountType !== 'school') return '/login'
    if (role !== 'school_admin') return '/login'

    return true
  }
}

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes
})

export default router
