<!-- src/views/student/StudentSchoolsView.vue -->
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
            <h2>Scoli auto</h2>
            <p class="subtitle">
              Cauta o scoala si vezi instructorii disponibili. Mai jos ai si bookingurile tale viitoare.
            </p>
          </div>
        </div>
        <div class="actions">
          <button class="ghost" type="button" @click="logout">
            Logout
          </button>
        </div>
      </div>

      <div v-if="pageError" class="alert">
        <span class="alertIcon" aria-hidden="true">!</span>
        <span>{{ pageError }}</span>
      </div>

      <div class="grid2">
        <!-- LEFT: Schools -->
        <section class="panel">
          <div class="panelHeader">
            <h3>Lista scoli</h3>
          </div>

          <div class="filters2">
            <div class="inputWrap">
              <span class="leftIcon" aria-hidden="true">
                <!-- search icon -->
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-4.35-4.35" />
                  <circle cx="11" cy="11" r="7" />
                </svg>
              </span>
              <input
                v-model.trim="searchName"
                type="text"
                placeholder="Cauta dupa nume..."
                :disabled="loadingSchools"
              />
            </div>

            <div class="inputWrap">
              <span class="leftIcon" aria-hidden="true">
                <!-- map pin icon -->
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    d="M12 21s7-4.5 7-11a7 7 0 10-14 0c0 6.5 7 11 7 11z"
                  />
                  <path stroke-linecap="round" stroke-linejoin="round" d="M12 10a2 2 0 100-4 2 2 0 000 4z" />
                </svg>
              </span>
              <input
                v-model.trim="searchCity"
                type="text"
                placeholder="Cauta dupa oras..."
                :disabled="loadingSchools"
              />
            </div>
          </div>

          <div v-if="loadingSchools" class="muted">Se incarca scolile...</div>

          <div v-else-if="filteredSchools.length === 0" class="muted">
            Nu exista scoli care sa corespunda cautarii.
          </div>

          <div v-else class="list">
            <button
              v-for="s in filteredSchools"
              :key="s.id"
              class="row"
              @click="selectSchool(s.id)"
              type="button"
              :title="`Vezi instructori pentru ${s.name}`"
            >
              <div class="rowMain">
                <div class="rowTitle">{{ s.name }}</div>
                <div class="rowSub">{{ schoolLocation(s) }}</div>
              </div>
              <span class="pill">Vezi instructori</span>
            </button>
          </div>
        </section>

        <!-- RIGHT: Upcoming bookings -->
        <section class="panel">
          <div class="panelHeader">
            <h3>Bookingurile mele viitoare</h3>
          </div>

          <div v-if="loadingBookings" class="muted">Se incarca bookingurile...</div>

          <div v-else-if="bookings.length === 0" class="muted">
            Nu ai bookinguri viitoare.
          </div>

          <div v-else class="list">
            <div v-for="b in bookings" :key="b.id" class="booking">
              <div class="bookingTop">
                <div class="bookingTitle">{{ b.school_name }}</div>

                <div class="bookingActions">
                  <div class="bookingTime">{{ formatDateTime(b.start_time) }} - {{ formatTime(b.end_time) }}</div>

                  <button
                    class="danger"
                    type="button"
                    @click="askCancelBooking(b)"
                    :disabled="cancelingId === b.id"
                    :title="cancelingId === b.id ? 'Se anuleaza...' : 'Anuleaza booking'"
                  >
                    {{ cancelingId === b.id ? 'Anulare...' : 'Anuleaza' }}
                  </button>
                </div>
              </div>

              <div class="bookingMeta">
                <span>Instructor: <b>{{ b.instructor_name }}</b></span>
                <span class="dot" aria-hidden="true">•</span>
                <span class="mutedInline">{{ b.school_location || '-' }}</span>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>

    <!-- CONFIRM CANCEL MODAL -->
    <div v-if="bookingToCancel" class="modalOverlay">
      <div class="modalCard" role="dialog" aria-modal="true" aria-label="Confirmare anulare booking">
        <h3>Confirmare anulare</h3>

        <p>Esti sigur ca vrei sa anulezi acest booking?</p>

        <div class="modalInfo">
          <b>{{ bookingToCancel.school_name }}</b><br />
          Instructor: <b>{{ bookingToCancel.instructor_name }}</b><br />
          {{ formatDateTime(bookingToCancel.start_time) }} - {{ formatTime(bookingToCancel.end_time) }}
        </div>

        <div class="modalActions">
          <button class="ghost" type="button" @click="bookingToCancel = null" :disabled="cancelingId === bookingToCancel.id">
            Renunta
          </button>

          <button
            class="danger"
            type="button"
            @click="confirmCancelBooking"
            :disabled="cancelingId === bookingToCancel.id"
          >
            {{ cancelingId === bookingToCancel.id ? 'Se anuleaza...' : 'Da, anuleaza' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { apiFetch, getErrorMessage } from '@/services/api'

const router = useRouter()

type School = {
  id: number
  name: string
  // schema veche:
  location?: string | null
  // schema noua:
  oras?: string | null
  adresa?: string | null
}

type UpcomingBooking = {
  id: number
  start_time: string
  end_time: string
  instructor_name: string
  school_id: number
  school_name: string
  school_location?: string | null
}

const schools = ref<School[]>([])
const bookings = ref<UpcomingBooking[]>([])

const loadingSchools = ref(false)
const loadingBookings = ref(false)
const pageError = ref('')

const searchName = ref('')
const searchCity = ref('')

const cancelingId = ref<number | null>(null)
const bookingToCancel = ref<UpcomingBooking | null>(null)

function logout() {
  localStorage.removeItem('token')
  localStorage.removeItem('userRole')
  localStorage.removeItem('accountType')
  router.push('/login')
}

function normalize(s: string): string {
  return s.toLowerCase().trim()
}

function schoolLocation(s: School) {
  // suporta si varianta veche (location), si varianta noua (oras + adresa)
  const parts = [s.location, s.oras, s.adresa].filter(Boolean)
  return parts.length ? parts.join(' • ') : '-'
}

function schoolCity(s: School) {
  // prefer oras, altfel fallback la location
  if (s.oras) return s.oras
  if (s.location) return s.location
  return ''
}

const filteredSchools = computed(() => {
  const nameTerm = normalize(searchName.value)
  const cityTerm = normalize(searchCity.value)

  return schools.value.filter((s) => {
    const okName = !nameTerm || normalize(s.name).includes(nameTerm)
    const okCity = !cityTerm || normalize(schoolCity(s)).includes(cityTerm)
    return okName && okCity
  })
})

async function loadSchools() {
  loadingSchools.value = true
  try {
    // public
    const data = await apiFetch<School[]>('/api/school/list', {}, { auth: false })
    schools.value = Array.isArray(data) ? data : []
  } catch (err: unknown) {
    throw new Error(
      getErrorMessage(err, 'Nu pot incarca scolile')
    )
  } finally {
    loadingSchools.value = false
  }
}

async function loadUpcomingBookings() {
  loadingBookings.value = true
  try {
    const data = await apiFetch<UpcomingBooking[]>('/api/student/bookings/upcoming')
    bookings.value = Array.isArray(data) ? data : []
  } catch (err: unknown) {
    throw new Error(
      getErrorMessage(err, 'Nu pot incarca bookingurile')
    )
  } finally {
    loadingBookings.value = false
  }
}

async function reloadAll() {
  pageError.value = ''
  try {
    await Promise.all([loadSchools(), loadUpcomingBookings()])
  } catch (err: unknown) {
    pageError.value = getErrorMessage(err, 'Eroare')
  }
}

function selectSchool(id: number) {
  router.push(`/student/schools/${id}/instructors`)
}

function askCancelBooking(b: UpcomingBooking) {
  bookingToCancel.value = b
}

async function confirmCancelBooking() {
  if (!bookingToCancel.value) return
  const b = bookingToCancel.value

  pageError.value = ''
  cancelingId.value = b.id

  try {
    await apiFetch(`/api/bookings/${b.id}`, { method: 'DELETE' })
    bookings.value = bookings.value.filter((x) => x.id !== b.id)
  } catch (err: unknown) {
    pageError.value = getErrorMessage(
      err,
      'Nu pot anula booking-ul'
    )
  } finally {
    cancelingId.value = null
    bookingToCancel.value = null
  }
}

function pad2(n: number) {
  return String(n).padStart(2, '0')
}

function toDate(s: string) {
  // start_time e in format "YYYY-MM-DD HH:MM" in DB
  const iso = String(s).replace(' ', 'T') + ':00'
  const d = new Date(iso)
  return Number.isNaN(d.getTime()) ? null : d
}

function formatDateTime(s: string) {
  const d = toDate(s)
  if (!d) return s
  return `${pad2(d.getDate())}.${pad2(d.getMonth() + 1)}.${d.getFullYear()} ${pad2(d.getHours())}:${pad2(d.getMinutes())}`
}

function formatTime(s: string) {
  const d = toDate(s)
  if (!d) return s
  return `${pad2(d.getHours())}:${pad2(d.getMinutes())}`
}

onMounted(reloadAll)
</script>

<style scoped>
/* aceeasi estetica ca Login/Register */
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
  box-shadow: 0 12px 40px rgba(0, 0, 0, 0.10);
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
  flex: 0 0 auto;
}

.header h2 {
  margin: 0;
  font-size: 20px;
  font-weight: 700;
  color: #111827;
}

.subtitle {
  margin: 2px 0 0 0;
  font-size: 13px;
  color: #6b7280;
}

.alert {
  display: flex;
  gap: 10px;
  align-items: center;
  background: #fef2f2;
  border: 1px solid #fecaca;
  color: #b91c1c;
  padding: 10px 12px;
  border-radius: 12px;
  margin-bottom: 12px;
  font-size: 13px;
}
.alertIcon {
  width: 18px;
  height: 18px;
  border-radius: 999px;
  display: grid;
  place-items: center;
  background: #ef4444;
  color: white;
  font-weight: 800;
}

.grid2 {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 14px;
}

@media (max-width: 860px) {
  .grid2 {
    grid-template-columns: 1fr;
  }
}

.panel {
  border: 1px solid rgba(0, 0, 0, 0.08);
  border-radius: 14px;
  padding: 12px;
  background: rgba(255, 255, 255, 0.85);
}

.panelHeader {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 10px;
}

.panelHeader h3 {
  margin: 0;
  font-size: 14px;
  font-weight: 800;
  color: #111827;
}

.filters2 {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
  margin-bottom: 12px;
}

@media (max-width: 560px) {
  .filters2 {
    grid-template-columns: 1fr;
  }
}

.inputWrap {
  position: relative;
  display: flex;
  align-items: center;
}

.leftIcon {
  position: absolute;
  left: 10px;
  color: #6b7280;
  display: grid;
  place-items: center;
}

input {
  width: 100%;
  height: 42px;
  padding: 0 12px 0 36px;
  border-radius: 12px;
  border: 1px solid rgba(0, 0, 0, 0.10);
  outline: none;
  background: white;
}
input:focus {
  border-color: rgba(37, 99, 235, 0.55);
  box-shadow: 0 0 0 4px rgba(37, 99, 235, 0.12);
}

.muted {
  color: #6b7280;
  font-size: 13px;
}
.mutedInline {
  color: #6b7280;
}

.list {
  display: grid;
  gap: 10px;
}

.row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 12px;
  border-radius: 14px;
  border: 1px solid rgba(0, 0, 0, 0.08);
  background: white;
  cursor: pointer;
  text-align: left;
}
.row:hover {
  border-color: rgba(37, 99, 235, 0.35);
  box-shadow: 0 10px 24px rgba(0, 0, 0, 0.06);
}

.rowTitle {
  font-weight: 800;
  color: #111827;
  font-size: 14px;
}

.rowSub {
  margin-top: 2px;
  font-size: 12px;
  color: #6b7280;
}

.pill {
  font-size: 12px;
  font-weight: 800;
  color: #1d4ed8;
  background: rgba(37, 99, 235, 0.10);
  border: 1px solid rgba(37, 99, 235, 0.18);
  padding: 7px 10px;
  border-radius: 999px;
  white-space: nowrap;
}

.booking {
  padding: 12px;
  border-radius: 14px;
  border: 1px solid rgba(0, 0, 0, 0.08);
  background: white;
}

.bookingTop {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 10px;
}

.bookingTitle {
  font-weight: 900;
  color: #111827;
  font-size: 14px;
}

.bookingActions {
  display: flex;
  align-items: center;
  gap: 10px;
}

.bookingTime {
  font-size: 12px;
  color: #111827;
  font-weight: 700;
  white-space: nowrap;
}

.bookingMeta {
  margin-top: 6px;
  font-size: 12px;
  color: #374151;
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.dot {
  color: #9ca3af;
}

.ghost {
  padding: 10px 12px;
  border-radius: 12px;
  border: 1px solid rgba(0, 0, 0, 0.10);
  background: white;
  color: #111827;
  font-weight: 600;
  cursor: pointer;
}
.ghost:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.danger {
  padding: 8px 10px;
  border-radius: 12px;
  border: 1px solid rgba(239, 68, 68, 0.25);
  background: rgba(239, 68, 68, 0.10);
  color: #b91c1c;
  font-weight: 800;
  font-size: 12px;
  cursor: pointer;
  white-space: nowrap;
}
.danger:hover {
  border-color: rgba(239, 68, 68, 0.45);
  box-shadow: 0 10px 24px rgba(0, 0, 0, 0.06);
}
.danger:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.actions {
  display: flex;
  gap: 8px;
}

.modalOverlay {
  position: fixed;
  inset: 0;
  background: rgba(17, 24, 39, 0.45);
  display: grid;
  place-items: center;
  z-index: 50;
  padding: 16px;
}

.modalCard {
  width: 100%;
  max-width: 420px;
  background: white;
  border-radius: 16px;
  padding: 18px;
  border: 1px solid rgba(0, 0, 0, 0.08);
  box-shadow: 0 30px 80px rgba(0, 0, 0, 0.25);
}

.modalCard h3 {
  margin: 0 0 6px 0;
  font-size: 18px;
  font-weight: 900;
  color: #111827;
}

.modalCard p {
  margin: 0 0 12px 0;
  font-size: 14px;
  color: #374151;
}

.modalInfo {
  background: #f9fafb;
  border: 1px solid rgba(0, 0, 0, 0.06);
  border-radius: 12px;
  padding: 10px;
  font-size: 13px;
  margin-bottom: 14px;
  color: #111827;
}

.modalActions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}
</style>
