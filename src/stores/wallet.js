import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { api } from '../api/useApi.js'

export const useWalletStore = defineStore('wallet', () => {
  const balances = ref([])
  const transactions = ref([])
  const loading = ref(false)
  const error = ref(null)

  const getBalance = computed(() => (currency) => {
    return balances.value.find(b => b.currency === currency)?.balance ?? 0
  })

  async function fetchBalances() {
    loading.value = true
    error.value = null
    try {
      balances.value = await api.getBalances()
    } catch (e) {
      error.value = e.message
    } finally {
      loading.value = false
    }
  }

  async function fetchTransactions() {
    try {
      const result = await api.getTransactions()
      transactions.value = result.content
    } catch (e) {
      error.value = e.message
    }
  }

  async function charge(currency, amount) {
    loading.value = true
    try {
      await api.charge(currency, amount)
      await fetchBalances()
    } finally {
      loading.value = false
    }
  }

  return { balances, transactions, loading, error, getBalance, fetchBalances, fetchTransactions, charge }
})
