import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { api } from '../api/useApi.js'

export const useWalletStore = defineStore('wallet', () => {
  const walletId = ref(null)
  const balances = ref([])
  const transactions = ref([])
  const loading = ref(false)
  const error = ref(null)

  const getBalance = computed(() => (currency) => {
    return balances.value.find(b => b.currency === currency)?.amount ?? 0
  })

  async function fetchBalances() {
    loading.value = true
    error.value = null
    try {
      const result = await api.getBalances()
      walletId.value = result.walletId
      balances.value = result.balances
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
    error.value = null
    try {
      const result = await api.charge(currency, amount)
      await Promise.all([fetchBalances(), fetchTransactions()])
      return result
    } catch (e) {
      error.value = e.message
      throw e
    } finally {
      loading.value = false
    }
  }

  async function pay(payload) {
    loading.value = true
    error.value = null
    try {
      const result = await api.pay(payload)
      await Promise.all([fetchBalances(), fetchTransactions()])
      return result
    } catch (e) {
      error.value = e.message
      throw e
    } finally {
      loading.value = false
    }
  }

  return { walletId, balances, transactions, loading, error, getBalance, fetchBalances, fetchTransactions, charge, pay }
})
