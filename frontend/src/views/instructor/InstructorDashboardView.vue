<!-- src/views/instructor/InstructorDashboardView.vue -->
<template>
  <div class="page">
    <div class="card">
      <div class="topbar">
        <div class="header">
          <div class="badge" aria-hidden="true">
            <!-- instructor icon -->
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
              <circle cx="12" cy="7" r="4" />
            </svg>
          </div>

          <div>
            <h2>Dashboard instructor</h2>
            <p class="subtitle">
              Vezi detaliile profilului si sesiunile rezervate de elevi.
            </p>
          </div>
        </div>

        <div class="actions">
          <button class="ghost" type="button" @click="logout">
            Logout
          </button>
        </div>
      </div>

      <div v-if="error" class="alert">
        <span class="alertIcon" aria-hidden="true">!</span>
        <span>{{ error }}</span>
      </div>

      <div class="grid2">
        <!-- LEFT: Status -->
        <section class="panel">
          <div class="panelHeader">
            <h3>Status</h3>
            <span v-if="me" class="chip" :class="me.is_approved === 1 ? 'chipOk' : 'chipWait'">
              {{ me.is_approved === 1 ? 'Aprobat' : 'In asteptare' }}
            </span>
          </div>

          <div v-if="loading" class="muted">Se incarca statusul...</div>

          <div v-else-if="!me" class="muted">
            Nu pot incarca statusul instructorului. Verifica endpoint-urile.
          </div>

          <div v-else class="statusBox">
            <div class="hint" v-if="me.is_approved === 0">
              Cererea ta este in asteptare. Dupa ce scoala te aproba, vor aparea si sesiunile rezervate.
              <div class="divider"></div>
            </div>

            <div class="row">
              <span class="label">Nume</span>
              <span class="value">{{ me.instructor_name || me.instructor_email || '-' }}</span>
            </div>

            <div class="row">
              <span class="label">Program</span>
              <span class="value">
                {{ formatWorkDays(me.work_days) }}
                <span v-if="me.work_start && me.work_end"> | {{ me.work_start }} - {{ me.work_end }}</span>
              </span>
            </div>

            <div class="row">
              <span class="label">Scoala</span>
              <span class="value">{{ me.school_name || '-' }}</span>
            </div>

            <div class="divider"></div>

            <div class="row">
              <span class="label">Masina</span>
              <span class="value">{{ me.vehicle_model || '-' }}</span>
            </div>

            <div class="row">
              <span class="label">Transmisie</span>
              <span class="value">{{ transmissionLabel(me.vehicle_transmission) }}</span>
            </div>

            <div class="row">
              <span class="label">Numar</span>
              <span class="value">{{ me.vehicle_plate_number || '-' }}</span>
            </div>

            <div class="row">
              <span class="label">An</span>
              <span class="value">{{ me.vehicle_year ?? '-' }}</span>
            </div>

          </div>
        </section>

        <!-- RIGHT: Bookings -->
        <section class="panel">
          <div class="panelHeader">
            <h3>Bookings</h3>

            <div class="tabs">
              <button
                class="tab"
                :class="{ active: tab === 'upcoming' }"
                type="button"
                @click="tab = 'upcoming'"
                :disabled="loading || !canShowBookings"
              >
                Viitoare
                <span class="tabCount">{{ upcomingCount }}</span>
              </button>

              <button
                class="tab"
                :class="{ active: tab === 'all' }"
                type="button"
                @click="tab = 'all'"
                :disabled="loading || !canShowBookings"
              >
                Toate
                <span class="tabCount">{{ bookings.length }}</span>
              </button>
            </div>
          </div>

          <div v-if="loading" class="muted">Se incarca sesiuni...</div>

          <div v-else-if="!canShowBookings" class="muted">
            Sesiunile sunt disponibile doar dupa aprobare.
          </div>

          <div v-else-if="filteredBookings.length === 0" class="empty">
            <div class="emptyTitle">Nicio sesiune</div>
            <div class="emptyText">
              {{ tab === 'upcoming' ? 'Nu ai sesiuni viitoare rezervate.' : 'Nu ai sesiuni rezervate inca.' }}
            </div>
          </div>

          <div v-else class="list">
            <article v-for="b in filteredBookings" :key="b.id" class="bookingCard">
              <div class="bookingTop">
                <div class="bookingWhen">
                  <div class="bookingDate">{{ formatDateTime(b.start_time) }} - {{ formatTime(b.end_time) }}</div>
                  <span class="muted">Elev: {{ b.student_name || b.student_email }}</span>
                </div>

                <!-- Daca e in viitor => buton Elimina
                     Daca e in trecut => nu afisam nimic -->
                <button
                  v-if="!isPast(b)"
                  class="danger"
                  type="button"
                  @click="askDeleteBooking(b)"
                  :disabled="deletingId === b.id"
                  :title="deletingId === b.id ? 'Se sterge...' : 'Elimina booking'"
                >
                  {{ deletingId === b.id ? 'Stergere...' : 'Anuleaza' }}
                </button>
              </div>


            </article>
          </div>
        </section>
      </div>
    </div>

    <!-- CONFIRM DELETE MODAL (identic ca structura/stil cu StudentSchoolsView.vue) -->
    <div v-if="bookingToDelete" class="modalOverlay">
      <div class="modalCard" role="dialog" aria-modal="true" aria-label="Confirmare eliminare booking">
        <h3>Confirmare anulare</h3>

        <p>Esti sigur ca vrei sa anulezi acest booking?</p>

        <div class="modalInfo">
          Elev: <b>{{ bookingToDelete.student_name || bookingToDelete.student_email }}</b><br />
          {{ formatDateTime(bookingToDelete.start_time) }} - {{ formatTime(bookingToDelete.end_time) }}
        </div>

        <div class="modalActions">
          <button
            class="ghost"
            type="button"
            @click="bookingToDelete = null"
            :disabled="deletingId === bookingToDelete.id"
          >
            Renunta
          </button>

          <button
            class="danger"
            type="button"
            @click="confirmDeleteBooking"
            :disabled="deletingId === bookingToDelete.id"
          >
            {{ deletingId === bookingToDelete.id ? 'Se sterge...' : 'Da, anuleaza' }}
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

type Me = {
  is_approved: 0 | 1
  school_id?: number | null
  school_name?: string | null

  instructor_name?: string | null
  instructor_email?: string | null

  work_days?: string | null
  work_start?: string | null
  work_end?: string | null

  vehicle_model?: string | null
  vehicle_transmission?: 'manual' | 'automatic' | null
  vehicle_plate_number?: string | null
  vehicle_year?: number | null
}

type BookingRow = {
  id: number
  start_time: string
  end_time: string
  student_email: string
  student_name: string
}

const loading = ref(false)
const error = ref('')
const me = ref<Me | null>(null)
const bookings = ref<BookingRow[]>([])

const tab = ref<'upcoming' | 'all'>('upcoming')

const deletingId = ref<number | null>(null)
const bookingToDelete = ref<BookingRow | null>(null)

const canShowBookings = computed(() => !!me.value && me.value.is_approved === 1)

function logout() {
  localStorage.removeItem('token')
  localStorage.removeItem('userRole')
  localStorage.removeItem('accountType')
  router.push('/login')
}

function pad2(n: number) {
  return String(n).padStart(2, '0')
}

function toDate(s: string) {
  // Accepta ISO (cu T) sau "YYYY-MM-DD HH:mm"
  const iso = s.includes('T') ? s : s.replace(' ', 'T')
  const d = new Date(iso)
  return Number.isNaN(d.getTime()) ? null : d
}

function formatDateTime(s: string) {
  const d = toDate(s)
  if (!d) return s
  return `${pad2(d.getDate())}.${pad2(d.getMonth() + 1)}.${d.getFullYear()} ${pad2(d.getHours())}:${pad2(
    d.getMinutes()
  )}`
}

function formatTime(s: string) {
  const d = toDate(s)
  if (!d) return s
  return `${pad2(d.getHours())}:${pad2(d.getMinutes())}`
}

function isPast(b: BookingRow) {
  const end = toDate(b.end_time)
  if (!end) return false
  return end.getTime() < Date.now()
}

const dayMap: Record<string, string> = {
  '1': 'Luni',
  '2': 'Marti',
  '3': 'Miercuri',
  '4': 'Joi',
  '5': 'Vineri',
  '6': 'Sambata',
  '7': 'Duminica'
}

function formatWorkDays(days?: string | null) {
  if (!days) return '-'
  return days
    .split(',')
    .map((d) => d.trim())
    .filter(Boolean)
    .map((d) => dayMap[d] || d)
    .join(', ')
}

function transmissionLabel(t?: string | null) {
  if (t === 'manual') return 'Manuala'
  if (t === 'automatic') return 'Automata'
  return '-'
}

const upcomingCount = computed(() => bookings.value.filter((b) => !isPast(b)).length)

const filteredBookings = computed(() => {
  const list = [...bookings.value].sort((a, b) => {
    const da = toDate(a.start_time)?.getTime() ?? 0
    const db = toDate(b.start_time)?.getTime() ?? 0
    return da - db
  })

  if (tab.value === 'all') return list
  return list.filter((b) => !isPast(b))
})

async function reload() {
  error.value = ''
  loading.value = true
  me.value = null
  bookings.value = []

  try {
    me.value = await apiFetch<Me>('/api/instructor/me')
    if (me.value?.is_approved === 1) {
      bookings.value = await apiFetch<BookingRow[]>('/api/instructor/bookings')
    }
  } catch (err: unknown) {
    error.value = getErrorMessage(err, 'Eroare')
  } finally {
    loading.value = false
  }
}

function askDeleteBooking(b: BookingRow) {
  error.value = ''
  bookingToDelete.value = b
}

async function confirmDeleteBooking() {
  if (!bookingToDelete.value) return

  const b = bookingToDelete.value
  deletingId.value = b.id
  error.value = ''

  try {
    // endpoint nou in backend: DELETE /api/instructor/bookings/:id
    await apiFetch<{ message: string }>(`/api/instructor/bookings/${b.id}`, { method: 'DELETE' })

    bookings.value = bookings.value.filter((x) => x.id !== b.id)
    bookingToDelete.value = null
  } catch (err: unknown) {
    error.value = getErrorMessage(err, 'Eroare la stergere')
  } finally {
    deletingId.value = null
  }
}

onMounted(reload)
</script>

<style scoped>
/* stil compatibil cu paginile student/register/login */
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
  border: 1px solid rgba(37, 99, 235, 0.35);
  background: rgba(37, 99, 235, 0.12);
  color: #1d4ed8;
  flex: 0 0 auto;
}

h2 {
  margin: 0;
  font-size: 18px;
  font-weight: 950;
  letter-spacing: -0.01em;
  color: #0f172a;
}

.subtitle {
  margin: 2px 0 0 0;
  font-size: 12px;
  color: #475569;
}

.actions {
  display: flex;
  gap: 8px;
}

.grid2 {
  display: grid;
  grid-template-columns: 1fr;
  gap: 14px;
  margin-top: 10px;
}

@media (min-width: 920px) {
  .grid2 {
    grid-template-columns: 0.9fr 1.1fr;
    align-items: start;
  }
}

.panel {
  background: white;
  border: 1px solid rgba(0, 0, 0, 0.08);
  border-radius: 16px;
  padding: 14px;
  box-shadow: 0 8px 22px rgba(0, 0, 0, 0.06);
}

.panelHeader {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 10px;
}

h3 {
  margin: 0;
  font-size: 14px;
  font-weight: 950;
  color: #0f172a;
}

.muted {
  color: #64748b;
  font-size: 13px;
}

.mono {
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace;
}

.alert {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  background: rgba(239, 68, 68, 0.08);
  border: 1px solid rgba(239, 68, 68, 0.25);
  color: #991b1b;
  border-radius: 14px;
  padding: 10px 12px;
  margin: 10px 0 6px 0;
  font-weight: 700;
  font-size: 13px;
}

.alertIcon {
  width: 20px;
  height: 20px;
  border-radius: 999px;
  display: grid;
  place-items: center;
  background: rgba(239, 68, 68, 0.15);
  border: 1px solid rgba(239, 68, 68, 0.25);
  flex: 0 0 auto;
}

.ghost {
  padding: 10px 12px;
  border-radius: 12px;
  border: 1px solid rgba(0, 0, 0, 0.10);
  background: white;
  color: #111827;
  font-weight: 900;
  cursor: pointer;
}

.ghost:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

/* butonul rosu identic ca in StudentSchoolsView */
.danger {
  padding: 8px 10px;
  border-radius: 12px;
  border: 1px solid rgba(239, 68, 68, 0.35);
  background: rgba(239, 68, 68, 0.12);
  color: #991b1b;
  font-weight: 950;
  font-size: 12px;
  cursor: pointer;
}

.danger:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.chip {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 10px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 900;
  border: 1px solid rgba(0, 0, 0, 0.08);
  background: rgba(15, 23, 42, 0.04);
  color: #0f172a;
}

.chipOk {
  border-color: rgba(16, 185, 129, 0.35);
  background: rgba(16, 185, 129, 0.12);
  color: #047857;
}

.chipWait {
  border-color: rgba(245, 158, 11, 0.35);
  background: rgba(245, 158, 11, 0.12);
  color: #92400e;
}

.statusBox {
  border: 1px solid rgba(0, 0, 0, 0.08);
  border-radius: 14px;
  padding: 12px;
  background: rgba(2, 6, 23, 0.02);
}

.row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 6px 2px;
}

.label {
  font-size: 12px;
  color: #64748b;
  font-weight: 800;
}

.value {
  font-size: 13px;
  font-weight: 950;
  color: #0f172a;
  text-align: right;
}

.hint {
  margin-top: 8px;
  font-size: 12px;
  color: #475569;
  line-height: 1.4;
}

.tabs {
  display: inline-flex;
  gap: 8px;
}

.tab {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 8px 10px;
  border-radius: 999px;
  border: 1px solid rgba(0, 0, 0, 0.10);
  background: white;
  font-weight: 900;
  font-size: 12px;
  cursor: pointer;
  color: #111827;
}

.tab:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.tab.active {
  border-color: rgba(37, 99, 235, 0.35);
  background: rgba(37, 99, 235, 0.12);
  color: #1d4ed8;
}

.tabCount {
  display: inline-grid;
  place-items: center;
  min-width: 22px;
  height: 20px;
  padding: 0 6px;
  border-radius: 999px;
  background: rgba(15, 23, 42, 0.06);
  border: 1px solid rgba(0, 0, 0, 0.06);
  font-size: 11px;
  font-weight: 950;
  color: #0f172a;
}

.list {
  display: grid;
  gap: 10px;
}

.bookingCard {
  border: 1px solid rgba(0, 0, 0, 0.08);
  border-radius: 16px;
  padding: 12px;
  background: white;
  box-shadow: 0 8px 18px rgba(0, 0, 0, 0.05);
}

.bookingTop {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 10px;
}

.bookingWhen {
  display: grid;
  gap: 2px;
}

.bookingDate {
  font-size: 13px;
  font-weight: 950;
  color: #0f172a;
}

.bookingTime {
  font-size: 12px;
  color: #64748b;
  font-weight: 800;
}

.bookingMeta {
  margin-top: 8px;
  display: flex;
  gap: 8px;
  align-items: center;
  font-size: 12px;
  color: #0f172a;
  font-weight: 800;
}

.divider {
  height: 1px;
  background: rgba(0, 0, 0, 0.08);
  margin: 10px 0;
}

.empty {
  border: 1px dashed rgba(0, 0, 0, 0.18);
  border-radius: 16px;
  padding: 14px;
  background: rgba(2, 6, 23, 0.02);
}

.emptyTitle {
  font-weight: 950;
  color: #0f172a;
  margin-bottom: 4px;
}

.emptyText {
  font-size: 12px;
  color: #64748b;
  font-weight: 800;
}

/* modal identic ca in StudentSchoolsView.vue */
.modalOverlay {
  position: fixed;
  inset: 0;
  background: rgba(15, 23, 42, 0.45);
  display: grid;
  place-items: center;
  padding: 16px;
  z-index: 50;
}

.modalCard {
  width: 100%;
  max-width: 520px;
  background: white;
  border-radius: 16px;
  border: 1px solid rgba(0, 0, 0, 0.12);
  box-shadow: 0 18px 60px rgba(0, 0, 0, 0.18);
  padding: 16px;
  color: #0f172a;
}

.modalCard h3 {
  margin-bottom: 8px;
}

.modalInfo {
  margin-top: 10px;
  padding: 10px 12px;
  border-radius: 14px;
  border: 1px solid rgba(0, 0, 0, 0.10);
  background: rgba(2, 6, 23, 0.03);
  font-size: 13px;
  color: #0f172a;
  line-height: 1.35;
}

.modalActions {
  margin-top: 14px;
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}
</style>
