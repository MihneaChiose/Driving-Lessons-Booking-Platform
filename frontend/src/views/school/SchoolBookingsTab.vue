<!-- src/views/school/SchoolBookingsTab.vue -->
<template>
  <div>
    <div v-if="missingEndpoint" class="empty">
      <div class="emptyTitle">Endpoint lipsa</div>
      <div class="emptyText">Nu exista GET /api/school/bookings in backend.</div>
    </div>

    <div v-else-if="items.length === 0" class="empty">
      <div class="emptyTitle">Niciun booking</div>
      <div class="emptyText">Nu exista bookinguri pentru moment.</div>
    </div>

    <div v-else class="list">
      <article v-for="b in items" :key="b.id" class="booking">
        <div class="bookingTop">
          <div>
            <div class="bookingTitle">{{ formatDateTime(b.start_time) }} - {{ formatTime(b.end_time) }}</div>
            <div class="bookingSub">
              Instructor: <b>{{ b.instructor_full_name }}</b>
              <span class="dot" aria-hidden="true">•</span>
              Student: <b>{{ b.student_full_name }}</b>
            </div>
          </div>
        </div>
      </article>
    </div>
  </div>
</template>

<script setup lang="ts">
type BookingRow = {
  id: number
  instructor_email: string
  student_email: string
  instructor_full_name: string
  student_full_name: string
  start_time: string
  end_time: string
}

defineProps<{
  items: BookingRow[]
  missingEndpoint: boolean
}>()

function pad2(n: number) {
  return String(n).padStart(2, '0')
}

function toDate(s: string) {
  // DB: "YYYY-MM-DD HH:MM"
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
</script>

<style scoped>
.list {
  display: grid;
  gap: 10px;
}

.booking {
  border: 1px solid rgba(0, 0, 0, 0.08);
  border-radius: 14px;
  padding: 12px;
  background: rgba(255, 255, 255, 0.92);
}

.bookingTop {
  display: flex;
  justify-content: space-between;
  gap: 12px;
}

.bookingTitle {
  font-weight: 900;
  color: #111827;
}

.bookingSub {
  margin-top: 6px;
  color: #6b7280;
  font-size: 13px;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
}

.dot {
  color: #9ca3af;
}

.pill {
  align-self: flex-start;
  border: 1px solid rgba(0, 0, 0, 0.12);
  background: rgba(0, 0, 0, 0.04);
  border-radius: 999px;
  padding: 6px 10px;
  font-size: 12px;
  font-weight: 900;
  color: #111827;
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
</style>
