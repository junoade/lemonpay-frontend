<script setup>
import Dashboard from './views/Dashboard.vue'
</script>

<template>
  <div class="min-h-screen bg-gray-50">
    <header class="bg-white border-b border-gray-200 px-4 py-3 flex items-center justify-between">
      <h1 class="text-lg font-bold text-yellow-500">🍋 LemonPay</h1>
      <button class="text-sm text-gray-500 hover:text-gray-700">로그아웃</button>
    </header>
    <main class="max-w-lg mx-auto px-4 py-6">
      <Dashboard />
    </main>
  </div>
</template>
