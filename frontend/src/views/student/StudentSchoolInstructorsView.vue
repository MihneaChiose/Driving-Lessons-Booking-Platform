<!-- src/views/student/StudentSchoolInstructorsView.vue -->
<template>
  <div class="page">
    <div class="card">
      <div class="topbar">
        <div class="header">
          <div class="badge" aria-hidden="true">
            <!-- users icon -->
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" />
              <path stroke-linecap="round" stroke-linejoin="round" d="M9 11a4 4 0 100-8 4 4 0 000 8z" />
              <path stroke-linecap="round" stroke-linejoin="round" d="M23 21v-2a4 4 0 00-3-3.87" />
              <path stroke-linecap="round" stroke-linejoin="round" d="M16 3.13a4 4 0 010 7.75" />
            </svg>
          </div>
          <div>
            <h2>Instructori si disponibilitate</h2>
            <p class="subtitle">Selecteaza o data, filtreaza instructorii si alege un slot liber (1h30).</p>
          </div>
        </div>

        <button class="ghost" type="button" @click="goBack">Inapoi</button>
      </div>

      <div v-if="error" class="alert">
        <span class="alertIcon" aria-hidden="true">!</span>
        <span>{{ error }}</span>
      </div>

      <div v-if="success" class="success">
        <span class="successIcon" aria-hidden="true">✓</span>
        <span>{{ success }}</span>
      </div>

      <div class="controls">
        <div class="control">
          <label>Data</label>
          <input type="date" v-model="date" :min="minDate" :disabled="loading" />
        </div>

        <div class="control">
          <label>An minim masina</label>
          <input
            type="number"
            min="1950"
            max="2100"
            step="1"
            v-model.number="minVehicleYear"
            placeholder="ex: 2018"
            :disabled="loading"
          />
        </div>

        <div class="control">
          <label>Transmisie</label>
          <select v-model="transmissionFilter" class="select" :disabled="loading">
            <option value="all">Toate</option>
            <option value="manual">Manuala</option>
            <option value="automatic">Automata</option>
          </select>
        </div>
      </div>

      <div v-if="loading" class="muted">Se incarca instructorii...</div>

      <div v-else-if="filteredInstructors.length === 0" class="muted">
        Nu exista instructori care sa corespunda filtrelor (sau nu exista instructori aprobati pentru scoala asta).
      </div>

      <div v-else class="grid">
        <div v-for="ins in filteredInstructors" :key="ins.instructorId" class="panel">
          <div class="panelHeader">
            <div>
              <div class="titleRow">
                <div class="instructorName">{{ ins.full_name }}</div>
              </div>

              <div class="meta">
                Program: <b>{{ ins.work_start }}</b> - <b>{{ ins.work_end }}</b>
                <span class="dot" aria-hidden="true">•</span>
                Zile: <b>{{ formatWorkDaysDisplay(ins.work_days) }}</b>
              </div>

              <div class="meta" v-if="ins.vehicle_model || ins.vehicle_year || ins.vehicle_transmission">
                Masina:
                <b v-if="ins.vehicle_model">{{ ins.vehicle_model }}</b>
                <span v-if="ins.vehicle_transmission"> ({{ ins.vehicle_transmission }})</span>
                <span v-if="ins.vehicle_plate_number"> • {{ ins.vehicle_plate_number }}</span>
                <span v-if="ins.vehicle_year"> • {{ ins.vehicle_year }}</span>
                <span v-if="!ins.vehicle_model && !ins.vehicle_year && !ins.vehicle_transmission"> -</span>
              </div>
            </div>
          </div>

          <div class="slots">
            <div class="slotsTitle">Sloturi disponibile (1h30)</div>

            <div v-if="loadingBookings[ins.instructorId]" class="muted">Se incarca disponibilitatea...</div>

            <div v-else class="slotsWrap">
              <div v-if="!instructorWorksOnSelectedDate(ins)" class="muted">
                Instructorul nu lucreaza in ziua selectata.
              </div>

              <template v-else>
                <button
                  v-for="slot in getAvailableSlots(ins)"
                  :key="slot"
                  class="slotBtn"
                  type="button"
                  @click="askCreateBooking(ins, slot)"
                  :disabled="bookingInProgress"
                  title="Rezerva o sesiune de 1h30"
                >
                  {{ slot }} - {{ addMinutesToHM(slot, SESSION_DURATION_MIN) }}
                </button>

                <div v-if="getAvailableSlots(ins).length === 0" class="muted">
                  Nu exista sloturi libere pentru data selectata.
                </div>
              </template>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- CONFIRM BOOKING MODAL -->
    <div v-if="bookingToCreate" class="modalOverlay">
      <div class="modalCard" role="dialog" aria-modal="true" aria-label="Confirmare booking">
        <h3>Confirmare booking</h3>

        <p>Esti sigur ca vrei sa programezi aceasta sedinta?</p>

        <div class="modalInfo">
          <b>{{ bookingToCreate.instructor.full_name }}</b><br />
          Data: <b>{{ formatDateShort(bookingToCreate.date) }}</b><br />
          Interval:
          <b>{{ extractTime(bookingToCreate.start_time) }}</b> - <b>{{ extractTime(bookingToCreate.end_time) }}</b>
        </div>

        <div class="modalActions">
          <button class="ghost" type="button" @click="bookingToCreate = null" :disabled="bookingInProgress">
            Renunta
          </button>

          <button class="primary" type="button" @click="confirmCreateBooking" :disabled="bookingInProgress">
            {{ bookingInProgress ? 'Se creeaza...' : 'Confirma' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { apiFetch } from '@/services/api'

const router = useRouter()
const route = useRoute()
const schoolId = Number(route.params.schoolId)

const SESSION_DURATION_MIN = 90
const SLOT_STEP_MIN = 30

type InstructorRow = {
  instructorId: number
  email: string
  full_name: string
  work_days: string
  work_start: string
  work_end: string
  vehicle_model?: string | null
  vehicle_transmission?: string | null
  vehicle_plate_number?: string | null
  vehicle_year?: number | null
}

type Booking = {
  start_time: string
  end_time: string
}

const instructors = ref<InstructorRow[]>([])
const bookingsByInstructor = ref<Record<number, Booking[]>>({})
const loadingBookings = ref<Record<number, boolean>>({})

const loading = ref(false)
const bookingInProgress = ref(false)
const error = ref('')
const success = ref('')

const date = ref(new Date().toISOString().slice(0, 10))

// filters
const minVehicleYear = ref<number | null>(null)
const transmissionFilter = ref<'all' | 'manual' | 'automatic'>('all')

const bookingToCreate = ref<null | {
  instructor: InstructorRow
  date: string
  slotHM: string
  start_time: string
  end_time: string
}>(null)

function goBack() {
  router.push('/student/schools')
}

function normTransmission(t?: string | null) {
  const v = String(t ?? '').toLowerCase().trim()
  if (v.includes('auto')) return 'automatic'
  if (v.includes('man')) return 'manual'
  if (v === 'automatic' || v === 'auto') return 'automatic'
  if (v === 'manual' || v === 'man') return 'manual'
  return ''
}

const filteredInstructors = computed(() => {
  const minY = minVehicleYear.value
  const tf = transmissionFilter.value

  return instructors.value.filter((ins) => {
    // an minim
    if (minY !== null && minY !== undefined && minY !== 0) {
      const y = ins.vehicle_year
      if (typeof y !== 'number') return false
      if (y < minY) return false
    }

    // transmisie
    if (tf !== 'all') {
      const t = normTransmission(ins.vehicle_transmission)
      if (t !== tf) return false
    }

    return true
  })
})

async function loadInstructors() {
  const data = await apiFetch<InstructorRow[]>(
    `/api/student/schools/${schoolId}/instructors`,
    {},
    { auth: false }
  )
  instructors.value = Array.isArray(data) ? data : []
}

async function loadBookingsForInstructor(instructorId: number) {
  loadingBookings.value[instructorId] = true
  try {
    const data = await apiFetch<Booking[]>(
      `/api/student/instructors/${instructorId}/bookings?date=${date.value}`,
      {},
      { auth: false }
    )
    bookingsByInstructor.value[instructorId] = Array.isArray(data) ? data : []
  } finally {
    loadingBookings.value[instructorId] = false
  }
}

async function loadAll() {
  error.value = ''
  success.value = ''
  loading.value = true

  try {
    await loadInstructors()

    // reset maps
    bookingsByInstructor.value = {}
    loadingBookings.value = {}

    // fetch bookings per instructor
    for (const ins of instructors.value) {
      await loadBookingsForInstructor(ins.instructorId)
    }
  } catch (err: unknown) {
    error.value = err instanceof Error
      ? err.message
      : 'Eroare'
  } finally {
    loading.value = false
  }
}

// --- formatting helpers for modal ---
function extractTime(dateTime: string): string {
  if (!dateTime) return ''
  return dateTime.split(' ')[1] || dateTime
}

function formatDateShort(dateStr: string): string {
  if (!dateStr) return ''

  const [yyyy, mm, dd] = dateStr.split('-')

  if (yyyy === undefined || mm === undefined || dd === undefined) {
    return dateStr
  }

  return `${dd}.${mm}.${yyyy.slice(2)}`
}

// --- Time helpers ---
function parseHM(hm: string): number | null {
  const [hoursPart, minutesPart] = hm.split(':')

  if (hoursPart === undefined || minutesPart === undefined) {
    return null
  }

  const hours = Number(hoursPart)
  const minutes = Number(minutesPart)

  if (
    !Number.isInteger(hours) ||
    !Number.isInteger(minutes) ||
    hours < 0 ||
    hours > 23 ||
    minutes < 0 ||
    minutes > 59
  ) {
    return null
  }

  return hours * 60 + minutes
}

function minutesToHM(mins: number): string {
  const hh = String(Math.floor(mins / 60)).padStart(2, '0')
  const mm = String(mins % 60).padStart(2, '0')
  return `${hh}:${mm}`
}

function addMinutesToHM(hm: string, minutes: number): string {
  const parsedMinutes = parseHM(hm)

  if (parsedMinutes === null) return hm

  return minutesToHM(parsedMinutes + minutes)
}

const minDate = (() => {
  const d = new Date()
  d.setDate(d.getDate() + 1)
  return d.toISOString().split('T')[0]
})()

function toDateTimeMs(dateStr: string, hm: string): number {
  return new Date(`${dateStr}T${hm}:00`).getTime()
}

function bookingToMs(b: Booking): { start: number; end: number } {
  const s = String(b.start_time).replace(' ', 'T')
  const e = String(b.end_time).replace(' ', 'T')
  const start = new Date(`${s}:00`).getTime()
  const end = new Date(`${e}:00`).getTime()
  return { start, end }
}

function overlaps(aStart: number, aEnd: number, bStart: number, bEnd: number): boolean {
  return aStart < bEnd && bStart < aEnd
}

// --- Work days helpers ---
function getDayIndex(dateStr: string): number {
  return new Date(`${dateStr}T00:00:00`).getDay() // 0=Sun..6=Sat
}

function parseWorkDays(workDays: string): Set<number> {
  const out = new Set<number>()
  const raw = (workDays || '').trim()
  if (!raw) return out

  const norm = raw
    .toLowerCase()
    .replace(/\./g, '')
    .replace(/\s+/g, ' ')

  const mapNameToDayIndex: Record<string, number> = {
    // english
    sun: 0, sunday: 0,
    mon: 1, monday: 1,
    tue: 2, tues: 2, tuesday: 2,
    wed: 3, wednesday: 3,
    thu: 4, thur: 4, thurs: 4, thursday: 4,
    fri: 5, friday: 5,
    sat: 6, saturday: 6,

    // romanian (no diacritics)
    duminica: 0,
    luni: 1,
    marti: 2,
    miercuri: 3,
    joi: 4,
    vineri: 5,
    sambata: 6
  }

  const tokens = norm
    .split(/[;,|]/)
    .flatMap(x => x.split(' '))
    .map(t => t.trim())
    .filter(Boolean)

  const addFromToken = (t: string) => {
    if (/^\d+$/.test(t)) {
      const n = Number(t)
      if (n >= 1 && n <= 7) out.add(n % 7) // 1=Mon..7=Sun
      else if (n >= 0 && n <= 6) out.add(n)
      return
    }
    const idx = mapNameToDayIndex[t]
    if (idx !== undefined) out.add(idx)
  }

  for (const t of tokens) {
    if (t.includes('-')) {
      const [a, b] = t.split('-').map(x => x.trim()).filter(Boolean)
      if (!a || !b) continue
      const aSet = parseWorkDays(a)
      const bSet = parseWorkDays(b)
      const aIdx = [...aSet][0]
      const bIdx = [...bSet][0]
      if (aIdx === undefined || bIdx === undefined) continue

      if (aIdx <= bIdx) for (let d = aIdx; d <= bIdx; d++) out.add(d)
      else {
        out.add(aIdx)
        out.add(bIdx)
      }
      continue
    }

    addFromToken(t)
  }

  return out
}

function formatWorkDaysDisplay(workDays: string): string {
  const set = parseWorkDays(workDays)
  if (set.size === 0) return workDays

  const order = [1, 2, 3, 4, 5, 6, 0] // Mon..Sun
  const roName: Record<number, string> = {
    0: 'Duminica',
    1: 'Luni',
    2: 'Marti',
    3: 'Miercuri',
    4: 'Joi',
    5: 'Vineri',
    6: 'Sambata'
  }

  const names = order.filter(d => set.has(d)).map(d => roName[d])
  return names.length ? names.join(', ') : workDays
}

function instructorWorksOnSelectedDate(ins: InstructorRow): boolean {
  const set = parseWorkDays(ins.work_days)
  if (set.size === 0) return true
  return set.has(getDayIndex(date.value))
}

// --- Slots ---
function getSlots(ins: InstructorRow): string[] {
  const startMin = parseHM(ins.work_start || '10:00')
  const endMin = parseHM(ins.work_end || '18:00')

  if (
    startMin === null ||
    endMin === null ||
    endMin <= startMin
  ) {
    return []
  }

  const slots: string[] = []

  for (
    let t = startMin;
    t + SESSION_DURATION_MIN <= endMin;
    t += SLOT_STEP_MIN
  ) {
    slots.push(minutesToHM(t))
  }

  return slots
}

function isSlotAvailable(instructorId: number, slotHM: string): boolean {
  const bookings = bookingsByInstructor.value[instructorId] || []
  if (bookings.length === 0) return true

  const slotStart = toDateTimeMs(date.value, slotHM)
  const slotEnd = slotStart + SESSION_DURATION_MIN * 60_000

  for (const b of bookings) {
    const { start, end } = bookingToMs(b)
    if (overlaps(slotStart, slotEnd, start, end)) return false
  }
  return true
}

function getAvailableSlots(ins: InstructorRow): string[] {
  if (!instructorWorksOnSelectedDate(ins)) return []
  return getSlots(ins).filter(slot => isSlotAvailable(ins.instructorId, slot))
}

function addMinutesToDateTime(dateStr: string, hm: string, minutes: number): string {
  const base = new Date(`${dateStr}T${hm}:00`)
  base.setMinutes(base.getMinutes() + minutes)

  const yyyy = base.getFullYear()
  const mo = String(base.getMonth() + 1).padStart(2, '0')
  const da = String(base.getDate()).padStart(2, '0')
  const hh = String(base.getHours()).padStart(2, '0')
  const mm = String(base.getMinutes()).padStart(2, '0')
  return `${yyyy}-${mo}-${da} ${hh}:${mm}`
}

// --- Booking flow (custom modal) ---
function askCreateBooking(ins: InstructorRow, slotHM: string) {
  error.value = ''
  success.value = ''

  if (!instructorWorksOnSelectedDate(ins)) {
    error.value = 'Instructorul nu lucreaza in ziua selectata.'
    return
  }

  if (!isSlotAvailable(ins.instructorId, slotHM)) {
    error.value = 'Slot indisponibil (tocmai a fost rezervat).'
    return
  }

  const start_time = `${date.value} ${slotHM}`
  const end_time = addMinutesToDateTime(date.value, slotHM, SESSION_DURATION_MIN)

  bookingToCreate.value = {
    instructor: ins,
    date: date.value,
    slotHM,
    start_time,
    end_time
  }
}

async function confirmCreateBooking() {
  if (!bookingToCreate.value) return

  error.value = ''
  success.value = ''
  bookingInProgress.value = true

  try {
    const { instructor, start_time, end_time } = bookingToCreate.value

    await apiFetch('/api/bookings', {
      method: 'POST',
      body: JSON.stringify({
        instructorId: instructor.instructorId,
        start_time,
        end_time
      })
    })

    success.value = 'Booking creat cu succes!'
    bookingToCreate.value = null

    // refresh availability for that instructor
    await loadBookingsForInstructor(instructor.instructorId)
  } catch (err: unknown) {
    error.value = err instanceof Error
      ? err.message
      : 'Eroare la booking'
  } finally {
    bookingInProgress.value = false
  }
}

// reload bookings when date changes (keep instructors list)
watch(date, async () => {
  error.value = ''
  success.value = ''
  bookingToCreate.value = null

  if (instructors.value.length === 0) return

  for (const ins of instructors.value) {
    await loadBookingsForInstructor(ins.instructorId)
  }
})

onMounted(loadAll)
</script>

<style scoped>
/* same vibe as StudentSchoolsView.vue */
.page {
  min-height: 100vh;
  display: grid;
  place-items: center;
  padding: 16px;
  background: radial-gradient(900px 500px at 20% 0%, rgba(59, 130, 246, 0.14), transparent 60%),
    radial-gradient(900px 500px at 80% 100%, rgba(99, 102, 241, 0.14), transparent 60%),
    #f6f7fb;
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
  align-items: flex-start;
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

.controls {
  display: grid;
  grid-template-columns: 200px 180px 180px;
  gap: 12px;
  margin: 12px 0 14px 0;
}

@media (max-width: 720px) {
  .controls {
    grid-template-columns: 1fr;
  }
}

.control label {
  display: block;
  font-size: 12px;
  color: #6b7280;
  font-weight: 800;
  margin-bottom: 6px;
}

input {
  width: 100%;
  height: 42px;
  padding: 0 12px;
  border-radius: 12px;
  border: 1px solid rgba(0, 0, 0, 0.10);
  outline: none;
  background: white;
}

input:focus {
  border-color: rgba(37, 99, 235, 0.55);
  box-shadow: 0 0 0 4px rgba(37, 99, 235, 0.12);
}

.select {
  width: 100%;
  height: 42px;
  border-radius: 12px;
  border: 1px solid rgba(0, 0, 0, 0.10);
  padding: 0 10px;
  background: white;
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
  margin-bottom: 10px;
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

.success {
  display: flex;
  gap: 10px;
  align-items: center;
  background: #ecfdf5;
  border: 1px solid #bbf7d0;
  color: #047857;
  padding: 10px 12px;
  border-radius: 12px;
  margin-bottom: 10px;
  font-size: 13px;
}
.successIcon {
  width: 18px;
  height: 18px;
  border-radius: 999px;
  display: grid;
  place-items: center;
  background: #10b981;
  color: white;
  font-weight: 900;
}

.muted {
  color: #6b7280;
  font-size: 13px;
}

.grid {
  display: grid;
  gap: 12px;
}

.panel {
  border: 1px solid rgba(0, 0, 0, 0.08);
  border-radius: 14px;
  padding: 12px;
  background: rgba(255, 255, 255, 0.85);
}

.panelHeader {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
}

.titleRow {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.instructorName {
  font-weight: 900;
  color: #111827;
  font-size: 14px;
}

.meta {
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

.slots {
  margin-top: 12px;
}

.slotsTitle {
  font-size: 13px;
  font-weight: 900;
  color: #111827;
  margin-bottom: 8px;
}

.slotsWrap {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.slotBtn {
  padding: 8px 10px;
  border-radius: 12px;
  border: 1px solid rgba(0, 0, 0, 0.10);
  background: white;
  color: #111827;
  font-weight: 800;
  font-size: 12px;
  cursor: pointer;
  white-space: nowrap;
}
.slotBtn:hover {
  border-color: rgba(37, 99, 235, 0.35);
  box-shadow: 0 10px 24px rgba(0, 0, 0, 0.06);
}
.slotBtn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.ghost {
  padding: 10px 12px;
  border-radius: 12px;
  border: 1px solid rgba(0, 0, 0, 0.10);
  background: white;
  color: #111827;
  font-weight: 700;
  cursor: pointer;
}
.ghost:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.primary {
  padding: 10px 12px;
  border-radius: 12px;
  border: 1px solid rgba(37, 99, 235, 0.35);
  background: rgba(37, 99, 235, 0.12);
  color: #1d4ed8;
  font-weight: 900;
  cursor: pointer;
}
.primary:disabled {
  opacity: 0.6;
  cursor: not-allowed;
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
