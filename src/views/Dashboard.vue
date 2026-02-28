<script setup>
import { onMounted } from 'vue'
import { useWalletStore } from '../stores/wallet.js'
import WalletCard from '../components/WalletCard.vue'
import TransactionList from '../components/TransactionList.vue'

const walletStore = useWalletStore()

onMounted(async () => {
  await Promise.all([
    walletStore.fetchBalances(),
    walletStore.fetchTransactions(),
  ])
})
</script>

<template>
  <div class="space-y-4">
    <WalletCard />
    <!-- PaymentForm and ExchangeModal will be added in Sprint 2 -->
    <TransactionList />
  </div>
</template>
