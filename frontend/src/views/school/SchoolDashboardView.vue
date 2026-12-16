<!-- src/views/school/SchoolDashboardView.vue -->
<template>
  <div class="page">
    <div class="card">
      <div class="topbar">
        <div class="header">
          <div class="badge" aria-hidden="true">
            <!-- school icon -->
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M3 10l9-6 9 6" />
              <path stroke-linecap="round" stroke-linejoin="round" d="M5 10v10h14V10" />
              <path stroke-linecap="round" stroke-linejoin="round" d="M9 20v-6h6v6" />
            </svg>
          </div>

          <div>
            <h2>
              Dashboard
              <span v-if="school?.name">- {{ school.name }}</span>
            </h2>

            <p class="subtitle">
              <span v-if="school">
                {{ school.location }}
              </span>
              <span v-else>
                Gestioneaza cererile instructorilor, instructorii aprobati si bookingurile.
              </span>
            </p>
          </div>
        </div>

        <div class="actions">
          <button class="ghost" type="button" @click="logout" :disabled="loading">
            Logout
          </button>
        </div>
      </div>

      <div v-if="error" class="alert">
        <span class="alertIcon" aria-hidden="true">!</span>
        <span>{{ error }}</span>
      </div>

      <section class="panel">
        <div class="panelHeader">
          <h3>Administrare</h3>

          <div class="tabs">
            <button
              class="tab"
              :class="{ active: tab === 'requests' }"
              type="button"
              @click="tab = 'requests'"
              :disabled="loading"
            >
              Cereri
              <span class="tabCount">{{ requests.length }}</span>
            </button>

            <button
              class="tab"
              :class="{ active: tab === 'instructors' }"
              type="button"
              @click="tab = 'instructors'"
              :disabled="loading"
            >
              Instructori
              <span class="tabCount">{{ approved.length }}</span>
            </button>

            <button
              class="tab"
              :class="{ active: tab === 'bookings' }"
              type="button"
              @click="tab = 'bookings'"
              :disabled="loading"
            >
              Bookings
              <span class="tabCount">{{ bookings.length }}</span>
            </button>
          </div>
        </div>

        <div v-if="loading" class="muted">Se incarca datele...</div>

        <SchoolRequestsTab
          v-else-if="tab === 'requests'"
          :items="requests"
          @approve="approveInstructor"
          @reject="rejectInstructor"
        />

        <SchoolInstructorsTab
          v-else-if="tab === 'instructors'"
          :items="approved"
          @removed="onRemovedInstructor"
        />

        <SchoolBookingsTab
          v-else
          :items="bookings"
          :missing-endpoint="bookingsMissing"
        />
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { ApiError, apiFetch } from '@/services/api'

import SchoolRequestsTab from './SchoolRequestsTab.vue'
import SchoolInstructorsTab from './SchoolInstructorsTab.vue'
import SchoolBookingsTab from './SchoolBookingsTab.vue'

const router = useRouter()

type InstructorRow = {
  instructorId: number
  email: string
  full_name: string
  is_approved: 0 | 1
  work_days: string
  work_start: string
  work_end: string
  vehicle_model?: string | null
  vehicle_transmission?: string | null
  vehicle_plate_number?: string | null
  vehicle_year?: number | null
}

type BookingRow = {
  id: number
  instructor_email: string
  instructor_full_name: string
  student_email: string
  student_full_name: string
  start_time: string
  end_time: string
}

type SchoolProfile = {
  id: number
  name: string
  email: string
  location: string
  created_at: string
}

const school = ref<SchoolProfile | null>(null)

const tab = ref<'requests' | 'instructors' | 'bookings'>('requests')
const loading = ref(false)
const error = ref('')

const instructors = ref<InstructorRow[]>([])
const bookings = ref<BookingRow[]>([])
const bookingsMissing = ref(false)

const requests = computed(() => instructors.value.filter((i) => i.is_approved === 0))
const approved = computed(() => instructors.value.filter((i) => i.is_approved === 1))

async function fetchInstructors() {
  const data = await apiFetch<InstructorRow[]>('/api/school/instructors')
  instructors.value = Array.isArray(data) ? data : []
}

async function fetchBookings() {
  bookingsMissing.value = false
  try {
    const data = await apiFetch<BookingRow[]>('/api/school/bookings')
    bookings.value = Array.isArray(data) ? data : []
  } catch (error: unknown) {
    // Daca endpoint-ul nu exista in backend, nu blocam pagina
    if (error instanceof ApiError && error.status === 404) {
      bookingsMissing.value = true
      bookings.value = []
      return
    }

    throw error
  }
}

async function fetchSchoolProfile() {
  const data = await apiFetch<SchoolProfile>('/api/school/me')
  school.value = data ?? null
}

async function reloadAll() {
  error.value = ''
  loading.value = true
  try {
    await Promise.all([fetchSchoolProfile(), fetchInstructors(), fetchBookings()])
  } catch (err: unknown) {
    error.value = err instanceof Error
      ? err.message
      : 'Nu pot incarca datele.'
  } finally {
    loading.value = false
  }
}

async function approveInstructor(instructorId: number) {
  error.value = ''
  try {
    await apiFetch(`/api/school/instructors/${instructorId}/approve`, {
      method: 'PATCH',
      body: JSON.stringify({ isApproved: 1 })
    })
    await reloadAll()
  } catch (err: unknown) {
    error.value = err instanceof Error
      ? err.message
      : 'Eroare la aprobare.'
  }
}

async function rejectInstructor(instructorId: number) {
  error.value = ''
  try {
    // reject cu delete al cererii
    await apiFetch(`/api/school/instructors/${instructorId}/approve`, {
      method: 'PATCH',
      body: JSON.stringify({ isApproved: 0, remove: true })
    })
    await reloadAll()
  } catch (err: unknown) {
    error.value = err instanceof Error
      ? err.message
      : 'Eroare la respingere.'
  }
}

function onRemovedInstructor(instructorId: number) {
  // scoatem imediat din lista locala (tab-ul va actualiza si count-ul)
  instructors.value = instructors.value.filter((x) => x.instructorId !== instructorId)
}

function logout() {
  localStorage.removeItem('token')
  localStorage.removeItem('userRole')
  localStorage.removeItem('accountType')
  router.push('/login')
}

onMounted(reloadAll)
</script>

<style scoped>
/* aceeasi estetica ca Login/Register + restul dashboard-urilor */
.page {
  min-height: 100vh;
  display: grid;
  place-items: center;
  padding: 16px;
  background: radial-gradient(900px 500px at 20% 0%, rgba(59, 130, 246, 0.14), transparent 60%),
    radial-gradient(900px 500px at 80% 100%, rgba(99, 102, 241, 0.14), transparent 60%), #f6f7fb;
}

.card {
  width: 100%;
  max-width: 980px;
  background: rgba(255, 255, 255, 0.92);
  border: 1px solid rgba(0, 0, 0, 0.08);
  border-radius: 16px;
  box-shadow: 0 12px 40px rgba(0, 0, 0, 0.1);
  padding: 18px;
}

.topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 12px;
}

.header {
  display: flex;
  gap: 12px;
  align-items: center;
}

.badge {
  width: 38px;
  height: 38px;
  border-radius: 12px;
  display: grid;
  place-items: center;
  background: #2563eb;
  color: white;
}

.header h2 {
  margin: 0;
  font-size: 20px;
  font-weight: 800;
  color: #111827;
}

.header h2 span {
  margin: 0;
  font-size: 20px;
  font-weight: 800;
  color: #111827;
}

.subtitle {
  margin: 2px 0 0 0;
  font-size: 13px;
  color: #6b7280;
}

.actions {
  display: flex;
  gap: 10px;
}

.ghost {
  border: 1px solid rgba(0, 0, 0, 0.12);
  background: transparent;
  color: #111827;
  border-radius: 12px;
  padding: 10px 12px;
  font-weight: 700;
  cursor: pointer;
}

.ghost:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.alert {
  display: flex;
  gap: 10px;
  align-items: flex-start;
  background: rgba(239, 68, 68, 0.08);
  border: 1px solid rgba(239, 68, 68, 0.25);
  color: #991b1b;
  border-radius: 12px;
  padding: 10px 12px;
  margin: 10px 0 12px 0;
}

.alertIcon {
  width: 20px;
  height: 20px;
  border-radius: 999px;
  display: grid;
  place-items: center;
  background: rgba(239, 68, 68, 0.18);
  font-weight: 900;
}

.panel {
  background: rgba(255, 255, 255, 0.9);
  border: 1px solid rgba(0, 0, 0, 0.08);
  border-radius: 16px;
  padding: 14px;
}

.panelHeader {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 12px;
}

.panelHeader h3 {
  margin: 0;
  font-size: 16px;
  font-weight: 800;
  color: #111827;
}

.tabs {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.tab {
  border: 1px solid rgba(0, 0, 0, 0.12);
  background: transparent;
  color: #111827;
  border-radius: 999px;
  padding: 8px 10px;
  font-weight: 800;
  cursor: pointer;
  display: inline-flex;
  gap: 8px;
  align-items: center;
}

.tab:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.tab.active {
  background: rgba(37, 99, 235, 0.12);
  border-color: rgba(37, 99, 235, 0.22);
}

.tabCount {
  background: rgba(0, 0, 0, 0.06);
  border: 1px solid rgba(0, 0, 0, 0.08);
  border-radius: 999px;
  padding: 2px 8px;
  font-size: 12px;
  font-weight: 900;
}

.muted {
  color: #6b7280;
  font-size: 14px;
}
</style>
