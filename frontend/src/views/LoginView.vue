<!-- src/views/LoginView.vue -->
<template>
  <div class="page">
    <div class="card">
      <div class="header">
        <div class="badge" aria-hidden="true">
          <!-- lock icon (fix size) -->
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M8 11V8a4 4 0 118 0v3" />
            <path stroke-linecap="round" stroke-linejoin="round" d="M7 20h10a2 2 0 002-2v-5a2 2 0 00-2-2H7a2 2 0 00-2 2v5a2 2 0 002 2z" />
          </svg>
        </div>
        <h2>Autentificare</h2>
      </div>

      <div v-if="error" class="alert">
        <span class="alertIcon" aria-hidden="true">!</span>
        <span>{{ error }}</span>
      </div>

      <form @submit.prevent="handleLogin" class="form">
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
            />
          </div>

          <p v-if="fieldErrors.email" class="hintError">{{ fieldErrors.email }}</p>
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
              autocomplete="current-password"
              placeholder="••••••••"
              :disabled="loading"
            />

            <button
              type="button"
              class="toggle"
              @click="showPassword = !showPassword"
              :disabled="loading"
            >
              {{ showPassword ? 'Ascunde' : 'Arata' }}
            </button>
          </div>

          <p v-if="fieldErrors.password" class="hintError">{{ fieldErrors.password }}</p>
        </div>

        <button type="submit" class="submit" :disabled="loading">
          <span v-if="loading" class="spinner" aria-hidden="true"></span>
          {{ loading ? 'Se autentifica...' : 'Intra in cont' }}
        </button>
      </form>

      <p class="footer">
        Nu ai cont?
        <router-link to="/register">Creeaza unul</router-link>
      </p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { login, persistAuth } from '@/services/auth'
import { ApiError } from '@/services/api'

const router = useRouter()

const email = ref('')
const password = ref('')
const showPassword = ref(false)

const loading = ref(false)
const error = ref('')

const fieldErrors = reactive<{ email?: string; password?: string }>({})

function validate() {
  fieldErrors.email = undefined
  fieldErrors.password = undefined

  let ok = true

  if (!email.value) {
    fieldErrors.email = 'Email este obligatoriu.'
    ok = false
  } else {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/i
    if (!re.test(email.value)) {
      fieldErrors.email = 'Email invalid.'
      ok = false
    }
  }

  if (!password.value) {
    fieldErrors.password = 'Parola este obligatorie.'
    ok = false
  }

  return ok
}

async function handleLogin(): Promise<void> {
  error.value = ''

  if (!validate()) return

  loading.value = true

  try {
    const data = await login(email.value, password.value)

    persistAuth(data)

    if (data.user.role === 'school_admin') {
      router.push('/school')
    } else if (data.user.role === 'instructor') {
      router.push('/instructor')
    } else {
      router.push('/student/schools')
    }
  } catch (err: unknown) {
    if (err instanceof ApiError) {
      error.value = err.message || 'Credentiale invalide.'
    } else {
      error.value = 'Nu s-a putut conecta la server.'
    }
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
/* pagina */
.page {
  min-height: 100vh;
  display: grid;
  place-items: center;
  padding: 16px;
  background: radial-gradient(900px 500px at 20% 0%, rgba(59,130,246,0.14), transparent 60%),
              radial-gradient(900px 500px at 80% 100%, rgba(99,102,241,0.14), transparent 60%),
              #f6f7fb;
}

/* card */
.card {
  width: 100%;
  max-width: 380px;
  background: rgba(255,255,255,0.92);
  border: 1px solid rgba(0,0,0,0.08);
  border-radius: 16px;
  box-shadow: 0 12px 40px rgba(0,0,0,0.10);
  padding: 18px;
}

/* header compact */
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
  font-weight: 700;
  color: #111827;
}

/* alert */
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
  font-size: 12px;
}

/* form layout */
.form {
  display: grid;
  gap: 10px;
}
.field label {
  display: block;
  font-size: 13px;
  font-weight: 600;
  color: #374151;
  margin: 0 0 6px 0;
}

/* input + icons */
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
input {
  width: 100%;
  border: 1px solid rgba(0,0,0,0.12);
  background: white;
  border-radius: 12px;
  padding: 10px 12px 10px 38px;
  font-size: 14px;
  outline: none;
  transition: box-shadow .15s, border-color .15s;
}
input:focus {
  border-color: #3b82f6;
  box-shadow: 0 0 0 4px rgba(59,130,246,0.16);
}
input:disabled {
  background: #f3f4f6;
  color: #6b7280;
}

.toggle {
  position: absolute;
  right: 6px;
  padding: 7px 10px;
  border: 0;
  background: transparent;
  border-radius: 10px;
  font-weight: 700;
  font-size: 12px;
  color: #374151;
  cursor: pointer;
}
.toggle:hover {
  background: rgba(0,0,0,0.06);
}
.toggle:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.hintError {
  margin: 6px 0 0 0;
  font-size: 12px;
  color: #dc2626;
}

/* button */
.submit {
  width: 100%;
  border: 0;
  border-radius: 12px;
  padding: 11px 12px;
  background: #2563eb;
  color: white;
  font-weight: 800;
  font-size: 14px;
  cursor: pointer;
  transition: transform .06s, background .15s, box-shadow .15s;
  display: inline-flex;
  justify-content: center;
  align-items: center;
  gap: 10px;
}
.submit:hover {
  background: #1d4ed8;
  box-shadow: 0 10px 22px rgba(37,99,235,0.25);
}
.submit:active {
  transform: translateY(1px);
}
.submit:disabled {
  opacity: 0.7;
  cursor: not-allowed;
  box-shadow: none;
}

/* spinner */
.spinner {
  width: 14px;
  height: 14px;
  border-radius: 999px;
  border: 2px solid rgba(255,255,255,0.45);
  border-top-color: white;
  animation: spin 0.8s linear infinite;
}
@keyframes spin {
  to { transform: rotate(360deg); }
}

/* footer */
.footer {
  margin: 12px 0 0 0;
  text-align: center;
  font-size: 13px;
  color: #4b5563;
}
.footer a {
  color: #2563eb;
  font-weight: 800;
}
.footer a:hover {
  text-decoration: underline;
}
</style>
