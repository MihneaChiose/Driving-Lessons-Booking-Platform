<!-- src/views/school/InstructorsView.vue -->
<template>
  <div class="p-6">
    <h1 class="text-2xl font-bold mb-4">Instructori</h1>

    <div v-if="loading" class="text-gray-500">Se încarcă...</div>

    <div v-else-if="instructors.length === 0" class="text-gray-500">
      Nu ai niciun instructor încă.
    </div>

    <ul v-else class="space-y-3">
      <li
        v-for="instructor in instructors"
        :key="instructor.instructorId"
        class="bg-white p-4 rounded shadow"
      >
        {{ instructor.full_name }} ({{ instructor.email }})
      </li>
    </ul>

    <button @click="$router.back()" class="mt-6 text-blue-600 hover:underline">
      ← Înapoi la dashboard
    </button>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { apiFetch } from '@/services/api'

type Instructor = {
  instructorId: number
  email: string
  full_name: string
  is_approved: 0 | 1
}

const instructors = ref<Instructor[]>([])
const loading = ref(true)

onMounted(async () => {
  try {
    instructors.value = await apiFetch<Instructor[]>(
      '/api/school/instructors'
    )
  } catch (err: unknown) {
    console.error(err)
  } finally {
    loading.value = false
  }
})
</script>
