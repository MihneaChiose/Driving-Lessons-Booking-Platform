<!-- src/views/school/SchoolInstructorsTab.vue -->
<template>
  <div>
    <div v-if="error" class="alert">
      <span class="alertIcon" aria-hidden="true">!</span>
      <span>{{ error }}</span>
    </div>

    <div v-if="success" class="okAlert">
      <span class="alertIcon" aria-hidden="true">✓</span>
      <span>{{ success }}</span>
    </div>

    <div v-if="items.length === 0" class="empty">
      <div class="emptyTitle">Niciun instructor aprobat</div>
      <div class="emptyText">Dupa aprobare, instructorii vor aparea aici.</div>
    </div>

    <div v-else class="list">
      <article v-for="i in items" :key="i.instructorId" class="item">
        <div class="itemMain">
          <div class="itemTitle">{{ i.full_name }}</div>
          <div class="itemSub">
            Program: {{ i.work_start }} - {{ i.work_end }} | Zile: {{ formatWorkDays(i.work_days) }}
          </div>

          <div v-if="hasVehicle(i)" class="itemSub2">
            Masina: <b>{{ i.vehicle_model || '-' }}</b>
            <span v-if="i.vehicle_transmission"> ({{ transmissionLabel(i.vehicle_transmission) }})</span>
            <span v-if="i.vehicle_plate_number"> | {{ i.vehicle_plate_number }}</span>
            <span v-if="i.vehicle_year"> | {{ i.vehicle_year }}</span>
          </div>
        </div>

        <div class="itemActions">
          <button
            class="danger"
            type="button"
            @click="askRemove(i)"
            :disabled="removingId === i.instructorId"
            :title="removingId === i.instructorId ? 'Se sterge...' : 'Elimina instructor'"
          >
            {{ removingId === i.instructorId ? 'Stergere...' : 'Elimina' }}
          </button>
        </div>
      </article>
    </div>

    <!-- CONFIRM REMOVE MODAL -->
    <div v-if="toRemove" class="modalOverlay">
      <div class="modalCard" role="dialog" aria-modal="true" aria-label="Confirmare eliminare instructor">
        <h3>Confirmare eliminare</h3>

        <p>Esti sigur ca vrei sa elimini acest instructor din scoala?</p>

        <div class="modalInfo">
          Instructor: <b>{{ toRemove.full_name }}</b><br />
          Program: <b>{{ toRemove.work_start }} - {{ toRemove.work_end }}</b><br />
          Zile: <b>{{ formatWorkDays(toRemove.work_days) }}</b>
        </div>

        <div class="modalActions">
          <button class="ghost" type="button" @click="toRemove = null" :disabled="removingId === toRemove.instructorId">
            Renunta
          </button>

          <button
            class="danger"
            type="button"
            @click="confirmRemove"
            :disabled="removingId === toRemove.instructorId"
          >
            {{ removingId === toRemove.instructorId ? 'Se sterge...' : 'Da, elimina' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { apiFetch, getErrorMessage } from '@/services/api'

type InstructorRow = {
  instructorId: number
  email: string
  full_name: string
  is_approved?: 0 | 1
  work_days: string
  work_start: string
  work_end: string
  vehicle_model?: string | null
  vehicle_transmission?: string | null
  vehicle_plate_number?: string | null
  vehicle_year?: number | null
}

defineProps<{ items: InstructorRow[] }>()

const emit = defineEmits<{
  (e: 'removed', instructorId: number): void
}>()

const removingId = ref<number | null>(null)
const error = ref('')
const success = ref('')
const toRemove = ref<InstructorRow | null>(null)

function hasVehicle(i: InstructorRow) {
  return !!(i.vehicle_model || i.vehicle_transmission || i.vehicle_plate_number || i.vehicle_year)
}

function transmissionLabel(x: string | null | undefined) {
  const v = (x || '').toLowerCase().trim()
  if (!v) return '-'
  if (v === 'manual') return 'Manuala'
  if (v === 'automatic') return 'Automata'
  return x || '-'
}

function askRemove(i: InstructorRow) {
  error.value = ''
  success.value = ''
  toRemove.value = i
}

async function confirmRemove() {
  if (!toRemove.value) return

  error.value = ''
  success.value = ''
  removingId.value = toRemove.value.instructorId

  try {
    await apiFetch(`/api/school/instructors/${toRemove.value.instructorId}`, {
      method: 'DELETE'
    })

    success.value = 'Instructor eliminat cu succes.'
    emit('removed', toRemove.value.instructorId)
  } catch (err: unknown) {
    error.value = getErrorMessage(
      err,
      'Nu s-a putut sterge instructorul.'
    )
  } finally {
    removingId.value = null
    toRemove.value = null
  }
}

const dayMap: Record<number, string> = {
  1: 'Luni',
  2: 'Marti',
  3: 'Miercuri',
  4: 'Joi',
  5: 'Vineri',
  6: 'Sambata',
  7: 'Duminica'
}

function formatWorkDays(workDays: string): string {
  const raw = (workDays || '').trim()
  if (!raw) return '-'
  if (/[a-zA-Z]/.test(raw)) return raw

  const nums = raw
    .split(/[\s,;|]+/)
    .map((x) => Number(x.trim()))
    .filter((n) => Number.isFinite(n))
    .map((n) => Math.trunc(n))
    .filter((n) => n >= 1 && n <= 7)

  if (nums.length === 0) return raw
  const uniqueSorted = Array.from(new Set(nums)).sort((a, b) => a - b)
  return uniqueSorted.map((d) => dayMap[d]).join(', ')
}
</script>

<style scoped>
.list {
  display: grid;
  gap: 10px;
}

.item {
  border: 1px solid rgba(0, 0, 0, 0.08);
  border-radius: 14px;
  padding: 12px;
  background: rgba(255, 255, 255, 0.92);
  display: flex;
  justify-content: space-between;
  gap: 12px;
}

.itemTitle {
  font-weight: 900;
  color: #111827;
}

.itemSub {
  margin-top: 4px;
  color: #6b7280;
  font-size: 13px;
}

.itemSub2 {
  margin-top: 6px;
  color: #374151;
  font-size: 13px;
}

.itemActions {
  display: flex;
  gap: 8px;
  align-items: center;
}

.ghost {
  border: 1px solid rgba(0, 0, 0, 0.12);
  background: transparent;
  color: #111827;
  border-radius: 12px;
  padding: 10px 12px;
  font-weight: 800;
  cursor: pointer;
}

.danger {
  border: 1px solid rgba(239, 68, 68, 0.35);
  background: rgba(239, 68, 68, 0.12);
  color: #991b1b;
  border-radius: 12px;
  padding: 10px 12px;
  font-weight: 900;
  cursor: pointer;
}

.danger:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.empty {
  border: 1px dashed rgba(0, 0, 0, 0.18);
  border-radius: 14px;
  padding: 18px;
  text-align: center;
}

.emptyTitle {
  font-weight: 900;
  color: #111827;
}

.emptyText {
  margin-top: 6px;
  color: #6b7280;
  font-size: 13px;
}

.alert,
.okAlert {
  display: flex;
  gap: 10px;
  align-items: flex-start;
  border-radius: 12px;
  padding: 10px 12px;
  margin: 10px 0 12px 0;
  border: 1px solid;
}

.alert {
  background: rgba(239, 68, 68, 0.08);
  border-color: rgba(239, 68, 68, 0.25);
  color: #991b1b;
}

.okAlert {
  background: rgba(16, 185, 129, 0.10);
  border-color: rgba(16, 185, 129, 0.25);
  color: #065f46;
}

.alertIcon {
  width: 20px;
  height: 20px;
  border-radius: 999px;
  display: grid;
  place-items: center;
  background: rgba(0, 0, 0, 0.06);
  font-weight: 900;
}

/* modal */
.modalOverlay {
  position: fixed;
  inset: 0;
  background: rgba(17, 24, 39, 0.45);
  display: grid;
  place-items: center;
  padding: 16px;
  z-index: 50;
}

.modalCard {
  width: 100%;
  max-width: 420px;
  background: rgba(255, 255, 255, 0.96);
  border: 1px solid rgba(0, 0, 0, 0.10);
  border-radius: 16px;
  box-shadow: 0 12px 40px rgba(0, 0, 0, 0.18);
  padding: 16px;
  color: #111827;
}

.modalCard h3 {
  margin: 0 0 8px 0;
  font-size: 18px;
  font-weight: 900;
  color: #111827;
}

.modalInfo {
  margin-top: 10px;
  padding: 10px 12px;
  border-radius: 12px;
  border: 1px solid rgba(0, 0, 0, 0.08);
  background: rgba(0, 0, 0, 0.03);
  font-size: 13px;
  color: #111827;
}

.modalActions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 14px;
}
</style>
