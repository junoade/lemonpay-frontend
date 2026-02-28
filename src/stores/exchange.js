import { defineStore } from 'pinia'
import { ref } from 'vue'
import { api } from '../api/useApi.js'

export const useExchangeStore = defineStore('exchange', () => {
  const rates = ref({})
  const loading = ref(false)

  async function fetchRate(from, to) {
    const key = `${from}-${to}`
    if (rates.value[key]) return rates.value[key]
    loading.value = true
    try {
      const result = await api.getRate(from, to)
      rates.value[key] = result
      return result
    } finally {
      loading.value = false
    }
  }

  async function exchange(payload) {
    loading.value = true
    try {
      return await api.exchange(payload)
    } finally {
      loading.value = false
    }
  }

  return { rates, loading, fetchRate, exchange }
})
