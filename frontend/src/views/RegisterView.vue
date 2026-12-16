<!-- src/views/RegisterView.vue -->
<template>
  <div class="page">
    <div class="card">
      <div class="header">
        <div class="badge" aria-hidden="true">
          <!-- user-plus icon -->
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M16 21v-2a4 4 0 00-4-4H6a4 4 0 00-4 4v2" />
            <path stroke-linecap="round" stroke-linejoin="round" d="M11 7a4 4 0 110-8 4 4 0 010 8z" transform="translate(1 5)" />
            <path stroke-linecap="round" stroke-linejoin="round" d="M20 8v6" />
            <path stroke-linecap="round" stroke-linejoin="round" d="M23 11h-6" />
          </svg>
        </div>
        <h2>Creeaza cont</h2>
      </div>

      <div v-if="error" class="alert">
        <span class="alertIcon" aria-hidden="true">!</span>
        <span>{{ error }}</span>
      </div>

      <!-- success message -->
      <div v-if="successMessage" class="success">
        <span class="successIcon" aria-hidden="true">✓</span>
        <div class="successBody">
          <div class="successTitle">Cont creat cu succes</div>
          <div class="successText">{{ successMessage }}</div>

          <div class="successActions">
            <button class="ghost" type="button" @click="goToLogin">Mergi la autentificare</button>
          </div>
        </div>
      </div>

      <form v-if="!successMessage" @submit.prevent="handleRegister" novalidate class="form">
        <!-- Role -->
        <div class="field">
          <label>Rol</label>
          <div class="inputWrap">
            <span class="leftIcon" aria-hidden="true">
              <!-- id-badge icon -->
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M4 7a2 2 0 012-2h12a2 2 0 012 2v10a2 2 0 01-2 2H6a2 2 0 01-2-2V7z" />
                <path stroke-linecap="round" stroke-linejoin="round" d="M9 9h6" />
                <path stroke-linecap="round" stroke-linejoin="round" d="M9 13h6" />
              </svg>
            </span>

            <select v-model="role" :disabled="loading">
              <option value="student">Elev</option>
              <option value="instructor">Instructor</option>
              <option value="school_admin">Scoala de soferi</option>
            </select>
          </div>
        </div>

        <!-- Common -->
        <div class="grid2">
          <div class="field">
            <label>Email</label>
            <div class="inputWrap">
              <span class="leftIcon" aria-hidden="true">
                <!-- mail icon -->
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M3 8l9 6 9-6" />
                  <path stroke-linecap="round" stroke-linejoin="round" d="M21 8v10a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h14a2 2 0 012 2z" />
                </svg>
              </span>

              <input
                v-model.trim="email"
                type="email"
                autocomplete="email"
                placeholder="nume@email.com"
                :disabled="loading"
                @blur="markTouched('email')"
              />
            </div>
            <p v-if="showError('email')" class="hintError">{{ errors.email }}</p>
          </div>

          <div class="field">
            <label>Parola</label>
            <div class="inputWrap">
              <span class="leftIcon" aria-hidden="true">
                <!-- key icon -->
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M15 7a4 4 0 11-8 0 4 4 0 018 0z" />
                  <path stroke-linecap="round" stroke-linejoin="round" d="M11 11l-8 8v2h2l2-2h2l2-2h2l2-2" />
                </svg>
              </span>

              <input
                v-model="password"
                :type="showPassword ? 'text' : 'password'"
                autocomplete="new-password"
                placeholder="Minim 8 caractere"
                :disabled="loading"
                @blur="markTouched('password')"
                class="withRightButton"
              />

              <button
                type="button"
                class="rightBtn"
                @click="toggleShowPassword"
                :disabled="loading"
                :aria-label="showPassword ? 'Ascunde parola' : 'Arata parola'"
              >
                {{ showPassword ? 'Ascunde' : 'Arata' }}
              </button>
            </div>
            <p v-if="showError('password')" class="hintError">{{ errors.password }}</p>
          </div>
        </div>

        <!-- STUDENT -->
        <div v-if="role === 'student'" class="section">
          <div class="sectionTitle">
            <span class="dot" aria-hidden="true"></span>
            Date elev
          </div>

          <div class="field">
            <label>Nume</label>
            <div class="inputWrap">
              <span class="leftIcon" aria-hidden="true">
                <!-- user icon -->
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2" />
                  <path stroke-linecap="round" stroke-linejoin="round" d="M12 11a4 4 0 100-8 4 4 0 000 8z" />
                </svg>
              </span>

              <input
                v-model.trim="name"
                type="text"
                placeholder="Nume complet"
                :disabled="loading"
                @blur="markTouched('name')"
              />
            </div>
            <p v-if="showError('name')" class="hintError">{{ errors.name }}</p>
          </div>
        </div>

        <!-- INSTRUCTOR -->
        <div v-if="role === 'instructor'" class="section">
          <div class="sectionTitle">
            <span class="dot" aria-hidden="true"></span>
            Date instructor
          </div>

          <div class="grid2">
            <div class="field">
              <label>Nume</label>
              <div class="inputWrap">
                <span class="leftIcon" aria-hidden="true">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2" />
                    <path stroke-linecap="round" stroke-linejoin="round" d="M12 11a4 4 0 100-8 4 4 0 000 8z" />
                  </svg>
                </span>

                <input
                  v-model.trim="name"
                  type="text"
                  placeholder="Nume complet"
                  :disabled="loading"
                  @blur="markTouched('name')"
                />
              </div>
              <p v-if="showError('name')" class="hintError">{{ errors.name }}</p>
            </div>

            <div class="field">
              <label>Scoala</label>
              <div class="inputWrap">
                <span class="leftIcon" aria-hidden="true">
                  <!-- building icon -->
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M3 21h18" />
                    <path stroke-linecap="round" stroke-linejoin="round" d="M5 21V7l7-4 7 4v14" />
                    <path stroke-linecap="round" stroke-linejoin="round" d="M9 9h1" />
                    <path stroke-linecap="round" stroke-linejoin="round" d="M14 9h1" />
                    <path stroke-linecap="round" stroke-linejoin="round" d="M9 13h1" />
                    <path stroke-linecap="round" stroke-linejoin="round" d="M14 13h1" />
                  </svg>
                </span>

                <select v-model="schoolId" :disabled="loading" @blur="markTouched('schoolId')">
                  <option value="">-- alege scoala --</option>
                  <option v-for="s in schools" :key="s.id" :value="String(s.id)">
                    {{ s.name }} <span v-if="s.location">({{ s.location }})</span>
                  </option>
                </select>
              </div>
              <p v-if="schoolsLoading" class="hintInfo">Se incarca scolile...</p>
              <p v-if="showError('schoolId')" class="hintError">{{ errors.schoolId }}</p>
            </div>
          </div>

          <div class="subCard">
            <div class="subTitle">Program lucru</div>

            <div class="days">
              <label v-for="d in days" :key="d.value" class="dayChip">
                <input type="checkbox" :checked="workDays.includes(d.value)" @change="toggleDay(d.value)" :disabled="loading" />
                <span>{{ d.label }}</span>
              </label>
            </div>
            <p v-if="showError('workDays')" class="hintError">{{ errors.workDays }}</p>

            <div class="grid2">
              <div class="field">
                <label>Inceput</label>
                <div class="inputWrap">
                  <span class="leftIcon" aria-hidden="true">
                    <!-- clock icon -->
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M12 8v5l3 2" />
                      <path stroke-linecap="round" stroke-linejoin="round" d="M12 22a10 10 0 110-20 10 10 0 010 20z" />
                    </svg>
                  </span>

                  <select v-model="workStart" :disabled="loading" @blur="markTouched('workStart')">
                    <option v-for="t in timeOptions" :key="t" :value="t">{{ t }}</option>
                  </select>
                </div>
                <p v-if="showError('workStart')" class="hintError">{{ errors.workStart }}</p>
              </div>

              <div class="field">
                <label>Sfarsit</label>
                <div class="inputWrap">
                  <span class="leftIcon" aria-hidden="true">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M12 8v5l3 2" />
                      <path stroke-linecap="round" stroke-linejoin="round" d="M12 22a10 10 0 110-20 10 10 0 010 20z" />
                    </svg>
                  </span>

                  <!-- only times strictly after Start -->
                  <select v-model="workEnd" :disabled="loading" @blur="markTouched('workEnd')">
                    <option v-for="t in endTimeOptions" :key="t" :value="t">{{ t }}</option>
                  </select>
                </div>
                <p v-if="showError('workEnd')" class="hintError">{{ errors.workEnd }}</p>
              </div>
            </div>

            <p v-if="showError('workHours')" class="hintError">{{ errors.workHours }}</p>
          </div>

          <div class="subCard">
            <div class="subTitle">Masina</div>

            <div class="grid2">
              <div class="field">
                <label>Model</label>
                <div class="inputWrap">
                  <span class="leftIcon" aria-hidden="true">
                    <!-- car icon -->
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M3 13l2-5a2 2 0 012-1h10a2 2 0 012 1l2 5" />
                      <path stroke-linecap="round" stroke-linejoin="round" d="M5 16h14" />
                      <path stroke-linecap="round" stroke-linejoin="round" d="M7 16a2 2 0 104 0" />
                      <path stroke-linecap="round" stroke-linejoin="round" d="M13 16a2 2 0 104 0" />
                    </svg>
                  </span>

                  <input
                    v-model.trim="vehicle.model"
                    type="text"
                    placeholder="ex: VW Golf 7"
                    :disabled="loading"
                    @blur="markTouched('vehicleModel')"
                  />
                </div>
                <p v-if="showError('vehicleModel')" class="hintError">{{ errors.vehicleModel }}</p>
              </div>

              <div class="field">
                <label>Transmisie</label>
                <div class="inputWrap">
                  <span class="leftIcon" aria-hidden="true">
                    <!-- settings icon -->
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M12 15a3 3 0 100-6 3 3 0 000 6z" />
                      <path stroke-linecap="round" stroke-linejoin="round" d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 01-1.41 3.41h-.1a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-3.41-1.41v-.1a1.65 1.65 0 00-.33-1.82l-.06-.06a1.65 1.65 0 00-1.82-.33h-.1a2 2 0 01-3.41-1.41v-.1a1.65 1.65 0 00-.33-1.82l-.06-.06A2 2 0 016.6 3h.1a1.65 1.65 0 001.82-.33l.06-.06A2 2 0 0112 3.7v.1a1.65 1.65 0 00.33 1.82l.06.06" />
                    </svg>
                  </span>

                  <select v-model="vehicle.transmission" :disabled="loading" @blur="markTouched('vehicleTransmission')">
                    <option value="manual">Manuala</option>
                    <option value="automatic">Automata</option>
                  </select>
                </div>
                <p v-if="showError('vehicleTransmission')" class="hintError">{{ errors.vehicleTransmission }}</p>
              </div>
            </div>

            <div class="grid2">
              <div class="field">
                <label>Numar (optional)</label>
                <div class="inputWrap">
                  <span class="leftIcon" aria-hidden="true">
                    <!-- hash icon -->
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M4 9h16M4 15h16M10 3L8 21M16 3l-2 18" />
                    </svg>
                  </span>

                  <input
                    v-model.trim="vehicle.plateNumber"
                    type="text"
                    placeholder="B 99 ABC"
                    :disabled="loading"
                    @blur="markTouched('vehiclePlate')"
                  />
                </div>
                <p v-if="showError('vehiclePlate')" class="hintError">{{ errors.vehiclePlate }}</p>
              </div>

              <div class="field">
                <label>An (optional)</label>
                <div class="inputWrap">
                  <span class="leftIcon" aria-hidden="true">
                    <!-- calendar icon -->
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M8 2v4M16 2v4M3 8h18" />
                      <path stroke-linecap="round" stroke-linejoin="round" d="M5 6h14a2 2 0 012 2v13a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2z" />
                    </svg>
                  </span>

                  <input v-model="vehicle.year" type="number" placeholder="2018" :disabled="loading" @blur="markTouched('vehicleYear')" />
                </div>
                <p v-if="showError('vehicleYear')" class="hintError">{{ errors.vehicleYear }}</p>
              </div>
            </div>
          </div>
        </div>

        <!-- SCHOOL ADMIN -->
        <div v-if="role === 'school_admin'" class="section">
          <div class="sectionTitle">
            <span class="dot" aria-hidden="true"></span>
            Date scoala
          </div>

          <div class="grid2">
            <div class="field">
              <label>Nume scoala</label>
              <div class="inputWrap">
                <span class="leftIcon" aria-hidden="true">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M3 21h18" />
                    <path stroke-linecap="round" stroke-linejoin="round" d="M5 21V7l7-4 7 4v14" />
                  </svg>
                </span>
                <input
                  v-model.trim="schoolName"
                  type="text"
                  placeholder="ex: DriveLink Academy"
                  :disabled="loading"
                  @blur="markTouched('schoolName')"
                />
              </div>
              <p v-if="showError('schoolName')" class="hintError">{{ errors.schoolName }}</p>
            </div>

            <div class="field">
              <label>Locatie</label>
              <div class="inputWrap">
                <span class="leftIcon" aria-hidden="true">
                  <!-- map-pin icon -->
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M21 10c0 6-9 12-9 12S3 16 3 10a9 9 0 1118 0z" />
                    <path stroke-linecap="round" stroke-linejoin="round" d="M12 10a3 3 0 100-6 3 3 0 000 6z" />
                  </svg>
                </span>
                <input
                  v-model.trim="schoolLocation"
                  type="text"
                  placeholder="ex: Bucuresti, Sector 3"
                  :disabled="loading"
                  @blur="markTouched('schoolLocation')"
                />
              </div>
              <p v-if="showError('schoolLocation')" class="hintError">{{ errors.schoolLocation }}</p>
            </div>
          </div>
        </div>

        <button type="submit" class="submit" :disabled="loading || hasAnyErrors">
          <span v-if="loading" class="spinner" aria-hidden="true"></span>
          {{ loading ? 'Se creeaza...' : 'Creeaza cont' }}
        </button>
      </form>

      <p class="footer">
        Ai deja cont?
        <router-link to="/login">Autentifica-te</router-link>
      </p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue'
import { useRouter } from 'vue-router'

type Role = 'student' | 'instructor' | 'school_admin'
type School = { id: number; name: string; location?: string | null }

type RegisterPayload =
  | {
      email: string
      password: string
      role: 'student'
      name: string
    }
  | {
      email: string
      password: string
      role: 'instructor'
      name: string
      schoolId: number
      workDays: string
      workStart: string
      workEnd: string
      vehicle: {
        model: string
        transmission: 'manual' | 'automatic'
        plateNumber: string | null
        year: number | null
      }
    }
  | {
      email: string
      password: string
      role: 'school_admin'
      schoolName: string
      location: string
    }

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function getApiErrorMessage(data: unknown, fallback: string): string {
  if (isRecord(data) && typeof data.error === 'string') {
    return data.error
  }

  return fallback
}

function isSchool(value: unknown): value is School {
  return (
    isRecord(value) &&
    typeof value.id === 'number' &&
    typeof value.name === 'string' &&
    (value.location === undefined || value.location === null || typeof value.location === 'string')
  )
}

const router = useRouter()

const API_BASE = `${(import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000').replace(/\/+$/, '')}/api`

const role = ref<Role>('student')
const email = ref('')
const password = ref('')
const showPassword = ref(false)

const name = ref('')

// Time options: only 00/30, 24h
const timeOptions = computed(() => {
  const out: string[] = []
  for (let h = 0; h <= 23; h++) {
    const hh = String(h).padStart(2, '0')
    out.push(`${hh}:00`)
    out.push(`${hh}:30`)
  }
  return out
})

// instructor-only
const schools = ref<School[]>([])
const schoolsLoading = ref(false)
const schoolId = ref('')

const workDays = ref<number[]>([1, 2, 3, 4, 5])
const workStart = ref('10:00')
const workEnd = ref('18:00')

// ensure End is always > Start by filtering options
function hmToMinutes(hm: string): number | null {
  if (!hm) return null
  const m = hm.trim().match(/^(\d{2}):(\d{2})$/)
  if (!m) return null
  const hh = Number(m[1])
  const mm = Number(m[2])
  if (!Number.isFinite(hh) || !Number.isFinite(mm)) return null
  if (hh < 0 || hh > 23 || mm < 0 || mm > 59) return null
  return hh * 60 + mm
}

const endTimeOptions = computed(() => {
  if (!workStart.value) return timeOptions.value
  const startMin = hmToMinutes(workStart.value)
  if (startMin === null) return timeOptions.value
  return timeOptions.value.filter((t) => {
    const tMin = hmToMinutes(t)
    return tMin !== null && tMin > startMin
  })
})

watch(workStart, () => {
  const allowed = endTimeOptions.value
  if (!allowed.includes(workEnd.value)) {
    workEnd.value = allowed[0] || ''
  }
})

watch(
  role,
  (r) => {
    if (r === 'instructor') {
      const allowed = endTimeOptions.value
      if (!allowed.includes(workEnd.value)) {
        workEnd.value = allowed[0] || '18:00'
      }
    }
  },
  { immediate: true }
)

const vehicle = ref({
  model: '',
  transmission: 'manual' as 'manual' | 'automatic',
  plateNumber: '',
  year: '' as string | number
})

// school_admin-only
const schoolName = ref('')
const schoolLocation = ref('')

const loading = ref(false)
const error = ref('')
const successMessage = ref('')

// ---- validation state
type ErrorBag = {
  email?: string
  password?: string
  name?: string
  schoolId?: string
  workDays?: string
  workStart?: string
  workEnd?: string
  workHours?: string
  vehicleModel?: string
  vehicleTransmission?: string
  vehiclePlate?: string
  vehicleYear?: string
  schoolName?: string
  schoolLocation?: string
}

const errorBagKeys: readonly (keyof ErrorBag)[] = [
  'email',
  'password',
  'name',
  'schoolId',
  'workDays',
  'workStart',
  'workEnd',
  'workHours',
  'vehicleModel',
  'vehicleTransmission',
  'vehiclePlate',
  'vehicleYear',
  'schoolName',
  'schoolLocation'
]

function isErrorBagKey(field: string): field is keyof ErrorBag {
  return errorBagKeys.some((key) => key === field)
}

const errors = reactive<ErrorBag>({})
const touched = reactive<Record<string, boolean>>({})
const submitAttempted = ref(false)

const days = [
  { value: 1, label: 'Luni' },
  { value: 2, label: 'Marti' },
  { value: 3, label: 'Miercuri' },
  { value: 4, label: 'Joi' },
  { value: 5, label: 'Vineri' },
  { value: 6, label: 'Sambata' },
  { value: 7, label: 'Duminica' }
]

function goToLogin() {
  router.push('/login')
}

function toggleShowPassword() {
  showPassword.value = !showPassword.value
}

function toggleDay(d: number) {
  const set = new Set(workDays.value)
  if (set.has(d)) set.delete(d)
  else set.add(d)
  workDays.value = Array.from(set).sort((a, b) => a - b)
  touched.workDays = true
}

async function fetchSchools() {
  try {
    schoolsLoading.value = true
    const res = await fetch(`${API_BASE}/school/list`)
    const data: unknown = await res.json()

    if (!res.ok) {
      throw new Error(getApiErrorMessage(data, 'Nu pot prelua scolile.'))
    }

    schools.value = Array.isArray(data) ? data.filter(isSchool) : []
  } catch (err: unknown) {
    error.value = err instanceof Error
      ? err.message
      : 'Eroare la preluarea scolilor.'
  } finally {
    schoolsLoading.value = false
  }
}

watch(role, async (newRole) => {
  error.value = ''
  successMessage.value = ''

  if (newRole === 'instructor' && schools.value.length === 0) {
    await fetchSchools()
  }

  clearErrors()
  validateAll()
})

function markTouched(field: string) {
  touched[field] = true
}

function showError(field: keyof ErrorBag) {
  return !!errors[field] && (submitAttempted.value || touched[String(field)] === true)
}

const hasAnyErrors = computed(() => Object.values(errors).some((v) => !!v))

function isNonEmpty(v: unknown): boolean {
  return typeof v === 'string' ? v.trim().length > 0 : v !== null && v !== undefined
}

function isValidEmail(e: string): boolean {
  const emailTrim = (e || '').trim()
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/i.test(emailTrim)
}

function validatePassword(pw: string): string | null {
  const p = pw || ''
  if (p.length < 8) return 'Parola trebuie sa aiba minim 8 caractere.'
  if (!/[a-z]/.test(p)) return 'Parola trebuie sa contina cel putin o litera mica.'
  if (!/[A-Z]/.test(p)) return 'Parola trebuie sa contina cel putin o litera mare.'
  if (!/[0-9]/.test(p)) return 'Parola trebuie sa contina cel putin o cifra.'
  return null
}

function isStartBeforeEnd(startHM: string, endHM: string): boolean {
  const s = hmToMinutes(startHM)
  const e = hmToMinutes(endHM)
  if (s === null || e === null) return false
  return s < e
}

function normalizePlate(plate: string): string {
  return (plate || '')
    .toUpperCase()
    .replace(/[-.]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

function isValidRoPlate(plateRaw: string): boolean {
  if (!plateRaw) return false
  const p = normalizePlate(plateRaw)
  const reB = /^B\s?\d{2,4}\s?[A-Z]{3}$/
  const re2 = /^[A-Z]{2}\s?\d{1,4}\s?[A-Z]{3}$/
  return reB.test(p) || re2.test(p)
}

function validateCarYearOptional(year: unknown): string | null {
  if (year === null || year === undefined || year === '') return null
  const y = Number(year)
  if (!Number.isFinite(y) || !Number.isInteger(y)) return 'Anul masinii trebuie sa fie un numar intreg.'
  const currentYear = new Date().getFullYear()
  if (y > currentYear) return `Anul masinii nu poate fi mai mare decat ${currentYear}.`
  if (y < 1950) return 'Anul masinii pare prea mic.'
  return null
}

function clearErrors() {
  for (const key of Object.keys(errors) as Array<keyof ErrorBag>) {
    delete errors[key]
  }
}

function validateAll() {
  clearErrors()

  if (!isNonEmpty(email.value)) errors.email = 'Email este obligatoriu.'
  else if (!isValidEmail(email.value)) errors.email = 'Email invalid.'

  if (!isNonEmpty(password.value)) errors.password = 'Parola este obligatorie.'
  else {
    const pwErr = validatePassword(password.value)
    if (pwErr) errors.password = pwErr
  }

  if (role.value === 'student') {
    if (!isNonEmpty(name.value)) errors.name = 'Numele este obligatoriu pentru elev.'
  }

  if (role.value === 'instructor') {
    if (!isNonEmpty(name.value)) errors.name = 'Numele este obligatoriu pentru instructor.'
    if (!isNonEmpty(schoolId.value)) errors.schoolId = 'Selecteaza o scoala.'

    if (!workDays.value || workDays.value.length === 0) errors.workDays = 'Selecteaza cel putin o zi de lucru.'

    if (!isNonEmpty(workStart.value)) errors.workStart = 'Ora de inceput este obligatorie.'
    if (!isNonEmpty(workEnd.value)) errors.workEnd = 'Ora de sfarsit este obligatorie.'
    if (isNonEmpty(workStart.value) && isNonEmpty(workEnd.value)) {
      if (!isStartBeforeEnd(workStart.value, workEnd.value)) {
        errors.workHours = 'Ora de start trebuie sa fie mai mica decat ora de end.'
      }
    }

    if (!isNonEmpty(vehicle.value.model)) errors.vehicleModel = 'Modelul masinii este obligatoriu.'
    if (!isNonEmpty(vehicle.value.transmission)) errors.vehicleTransmission = 'Transmisia este obligatorie.'

    if (isNonEmpty(vehicle.value.plateNumber)) {
      if (!isValidRoPlate(vehicle.value.plateNumber)) {
        errors.vehiclePlate = 'Numar invalid (ex: B 123 ABC, CJ 01 XYZ).'
      }
    }

    const yearErr = validateCarYearOptional(vehicle.value.year)
    if (yearErr) errors.vehicleYear = yearErr
  }

  if (role.value === 'school_admin') {
    if (!isNonEmpty(schoolName.value)) errors.schoolName = 'Numele scolii este obligatoriu.'
    if (!isNonEmpty(schoolLocation.value)) errors.schoolLocation = 'Locatia scolii este obligatorie.'
  }
}

watch(
  [
    role,
    email,
    password,
    name,
    schoolId,
    workDays,
    workStart,
    workEnd,
    schoolName,
    schoolLocation,
    () => vehicle.value.model,
    () => vehicle.value.transmission,
    () => vehicle.value.plateNumber,
    () => vehicle.value.year
  ],
  () => {
    if (submitAttempted.value || Object.values(touched).some(Boolean)) {
      validateAll()
    }
  },
  { deep: true }
)

const handleRegister = async () => {
  error.value = ''
  successMessage.value = ''
  submitAttempted.value = true

  touched.email = true
  touched.password = true
  if (role.value === 'student') touched.name = true
  if (role.value === 'instructor') {
    touched.name = true
    touched.schoolId = true
    touched.workDays = true
    touched.workStart = true
    touched.workEnd = true
    touched.vehicleModel = true
    touched.vehicleTransmission = true
    touched.vehiclePlate = true
    touched.vehicleYear = true
  }
  if (role.value === 'school_admin') {
    touched.schoolName = true
    touched.schoolLocation = true
  }

  validateAll()
  if (hasAnyErrors.value) {
    error.value = 'Te rog corecteaza campurile marcate.'
    return
  }

  const selectedRole = role.value
  const credentials = {
    email: email.value.trim(),
    password: password.value
  }

  let payload: RegisterPayload

  if (selectedRole === 'student') {
    payload = {
      ...credentials,
      role: 'student',
      name: name.value.trim()
    }
  } else if (selectedRole === 'instructor') {
    payload = {
      ...credentials,
      role: 'instructor',
      name: name.value.trim(),
      schoolId: Number(schoolId.value),
      workDays: workDays.value.join(','),
      workStart: workStart.value,
      workEnd: workEnd.value,
      vehicle: {
        model: vehicle.value.model.trim(),
        transmission: vehicle.value.transmission,
        plateNumber: isNonEmpty(vehicle.value.plateNumber)
          ? normalizePlate(vehicle.value.plateNumber)
          : null,
        year: isNonEmpty(vehicle.value.year) ? Number(vehicle.value.year) : null
      }
    }
  } else {
    payload = {
      ...credentials,
      role: 'school_admin',
      schoolName: schoolName.value.trim(),
      location: schoolLocation.value.trim()
    }
  }

  try {
    loading.value = true

    const response = await fetch(`${API_BASE}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    })

    let data: unknown = null

    try {
      data = await response.json()
    } catch {
      data = null
    }

    if (response.ok) {
      successMessage.value = 'Te poti autentifica acum cu email-ul si parola setata.'
      error.value = ''
    } else {
      if (isRecord(data) && isRecord(data.fields)) {
        for (const [field, message] of Object.entries(data.fields)) {
          if (typeof message === 'string' && isErrorBagKey(field)) {
            errors[field] = message
          }
        }
      }

      error.value = getApiErrorMessage(data, 'Eroare la inregistrare')
    }
  } catch {
    error.value = 'Nu s-a putut conecta la server'
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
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
  max-width: 860px;
  background: rgba(255, 255, 255, 0.92);
  border: 1px solid rgba(0, 0, 0, 0.08);
  border-radius: 16px;
  box-shadow: 0 12px 40px rgba(0, 0, 0, 0.10);
  padding: 18px;
}

.header {
  text-align: center;
  margin-bottom: 12px;
}

.badge {
  width: 38px;
  height: 38px;
  margin: 0 auto 8px auto;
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
  font-weight: 900;
  font-size: 12px;
}

.success {
  display: flex;
  gap: 10px;
  align-items: flex-start;
  background: #ecfdf5;
  border: 1px solid #bbf7d0;
  color: #047857;
  padding: 12px;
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
  font-size: 12px;
  flex: 0 0 auto;
  margin-top: 2px;
}

.successBody {
  display: grid;
  gap: 6px;
}

.successTitle {
  font-weight: 900;
  color: #065f46;
  font-size: 13px;
}

.successText {
  color: #047857;
  font-size: 13px;
}

.successActions {
  margin-top: 2px;
}

.ghost {
  padding: 10px 12px;
  border-radius: 12px;
  border: 1px solid rgba(0, 0, 0, 0.10);
  background: white;
  color: #111827;
  font-weight: 800;
  cursor: pointer;
}

.ghost:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.form {
  display: grid;
  gap: 12px;
}

.section {
  margin-top: 4px;
}

.sectionTitle {
  display: flex;
  align-items: center;
  gap: 10px;
  font-weight: 800;
  color: #111827;
  font-size: 13px;
  margin: 6px 0 6px 0;
}

.dot {
  width: 8px;
  height: 8px;
  border-radius: 999px;
  background: #2563eb;
}

.subCard {
  margin-top: 10px;
  padding: 12px;
  border: 1px solid rgba(0, 0, 0, 0.08);
  border-radius: 14px;
  background: rgba(255, 255, 255, 0.85);
}

.subTitle {
  font-weight: 800;
  color: #111827;
  font-size: 13px;
  margin-bottom: 8px;
}

.grid2 {
  display: grid;
  grid-template-columns: 1fr;
  gap: 10px;
}

@media (min-width: 820px) {
  .grid2 {
    grid-template-columns: 1fr 1fr;
  }
}

.field label {
  display: block;
  font-size: 13px;
  font-weight: 700;
  color: #374151;
  margin: 0 0 6px 0;
}

.inputWrap {
  position: relative;
  display: flex;
  align-items: center;
}

.leftIcon {
  position: absolute;
  left: 10px;
  color: #9ca3af;
  display: grid;
  place-items: center;
}

input,
select {
  width: 100%;
  border: 1px solid rgba(0, 0, 0, 0.12);
  background: white;
  border-radius: 12px;
  padding: 10px 12px 10px 38px;
  font-size: 14px;
  outline: none;
  transition: box-shadow 0.15s, border-color 0.15s;
}

.withRightButton {
  padding-right: 92px;
}

.rightBtn {
  position: absolute;
  right: 8px;
  height: 30px;
  padding: 0 10px;
  border-radius: 10px;
  border: 1px solid rgba(0, 0, 0, 0.12);
  background: rgba(255, 255, 255, 0.9);
  color: #111827;
  font-weight: 800;
  font-size: 12px;
  cursor: pointer;
}

.rightBtn:hover {
  box-shadow: 0 10px 22px rgba(0, 0, 0, 0.06);
}

.rightBtn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

input:focus,
select:focus {
  border-color: #3b82f6;
  box-shadow: 0 0 0 4px rgba(59, 130, 246, 0.16);
}

input:disabled,
select:disabled {
  background: #f3f4f6;
  color: #6b7280;
}

.hintError {
  margin: 6px 0 0 0;
  font-size: 12px;
  color: #dc2626;
}

.hintInfo {
  margin: 6px 0 0 0;
  font-size: 12px;
  color: #6b7280;
}

.days {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 8px;
}

.dayChip {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 8px 10px;
  border: 1px solid rgba(0, 0, 0, 0.10);
  background: rgba(255, 255, 255, 0.9);
  border-radius: 999px;
  font-size: 13px;
  color: #374151;
  user-select: none;
}

.dayChip input {
  width: 16px;
  height: 16px;
  padding: 0;
  border-radius: 4px;
  box-shadow: none;
  border: 1px solid rgba(0, 0, 0, 0.25);
}

.submit {
  width: 100%;
  border: 0;
  border-radius: 12px;
  padding: 11px 12px;
  background: #2563eb;
  color: white;
  font-weight: 900;
  font-size: 14px;
  cursor: pointer;
  transition: transform 0.06s, background 0.15s, box-shadow 0.15s;
  display: inline-flex;
  justify-content: center;
  align-items: center;
  gap: 10px;
  margin-top: 4px;
}

.submit:hover {
  background: #1d4ed8;
  box-shadow: 0 10px 22px rgba(37, 99, 235, 0.25);
}

.submit:active {
  transform: translateY(1px);
}

.submit:disabled {
  opacity: 0.7;
  cursor: not-allowed;
  box-shadow: none;
}

.spinner {
  width: 14px;
  height: 14px;
  border-radius: 999px;
  border: 2px solid rgba(255, 255, 255, 0.45);
  border-top-color: white;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

.footer {
  margin: 12px 0 0 0;
  text-align: center;
  font-size: 13px;
  color: #4b5563;
}

.footer a {
  color: #2563eb;
  font-weight: 900;
}

.footer a:hover {
  text-decoration: underline;
}
</style>
