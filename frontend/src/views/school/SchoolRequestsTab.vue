<!-- src/views/school/SchoolRequestsTab.vue -->
<template>
  <div>
    <div v-if="items.length === 0" class="empty">
      <div class="emptyTitle">Nicio cerere</div>
      <div class="emptyText">Nu exista cereri de aprobare pentru moment.</div>
    </div>

    <div v-else class="list">
      <article v-for="i in items" :key="i.instructorId" class="item">
        <div class="itemMain">
          <div class="itemTitle">{{ i.full_name || i.email }}</div>
          <div class="itemSub">
            Program: {{ i.work_start }} - {{ i.work_end }} | Zile: {{ formatWorkDays(i.work_days) }}
          </div>
        </div>

        <div class="itemActions">
          <button class="ok" type="button" @click="ask('approve', i)">
            Accepta
          </button>
          <button class="danger" type="button" @click="ask('reject', i)">
            Respinge
          </button>
        </div>
      </article>
    </div>

    <!-- CONFIRM MODAL -->
    <div v-if="pendingAction" class="modalOverlay">
      <div class="modalCard" role="dialog" aria-modal="true" aria-label="Confirmare actiune">
        <h3>{{ pendingAction.kind === 'approve' ? 'Confirmare aprobare' : 'Confirmare respingere' }}</h3>

        <p>
          {{
            pendingAction.kind === 'approve'
              ? 'Esti sigur ca vrei sa aprobi acest instructor?'
              : 'Esti sigur ca vrei sa respingi aceasta cerere?'
          }}
        </p>

        <div class="modalInfo">
          Instructor: <b>{{ pendingAction.item.full_name || pendingAction.item.email }}</b><br />
          Program: <b>{{ pendingAction.item.work_start }} - {{ pendingAction.item.work_end }}</b><br />
          Zile: <b>{{ formatWorkDays(pendingAction.item.work_days) }}</b>
        </div>

        <div class="modalActions">
          <button class="ghost" type="button" @click="pendingAction = null">
            Renunta
          </button>

          <button
            :class="pendingAction.kind === 'approve' ? 'ok' : 'danger'"
            type="button"
            @click="confirm"
          >
            {{ pendingAction.kind === 'approve' ? 'Da, aproba' : 'Da, respinge' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

type InstructorRow = {
  instructorId: number
  email: string
  full_name: string
  is_approved: 0 | 1
  work_days: string
  work_start: string
  work_end: string
}

defineProps<{ items: InstructorRow[] }>()

const emit = defineEmits<{
  (e: 'approve', instructorId: number): void
  (e: 'reject', instructorId: number): void
}>()

const pendingAction = ref<null | { kind: 'approve' | 'reject'; item: InstructorRow }>(null)

function ask(kind: 'approve' | 'reject', item: InstructorRow) {
  pendingAction.value = { kind, item }
}

function confirm() {
  if (!pendingAction.value) return
  const { kind, item } = pendingAction.value
  pendingAction.value = null

  if (kind === 'approve') emit('approve', item.instructorId)
  else emit('reject', item.instructorId)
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

.ok {
  border: 1px solid rgba(16, 185, 129, 0.35);
  background: rgba(16, 185, 129, 0.12);
  color: #065f46;
  border-radius: 12px;
  padding: 10px 12px;
  font-weight: 900;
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

/* modal (identic ca in celelalte pagini) */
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
