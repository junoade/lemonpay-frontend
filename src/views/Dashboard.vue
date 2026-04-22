<script setup>
import { ref, onMounted } from 'vue'
import { useWalletStore } from '../stores/wallet.js'
import WalletCard from '../components/WalletCard.vue'
import TransactionList from '../components/TransactionList.vue'
import ChargeModal from '../components/ChargeModal.vue'

const walletStore = useWalletStore()

const showCharge = ref(false)
const chargeCurrency = ref('KRW')

function openChargeModal(currency) {
  chargeCurrency.value = currency
  showCharge.value = true
}

onMounted(async () => {
  await Promise.all([
    walletStore.fetchBalances(),
    walletStore.fetchTransactions(),
  ])
})
</script>

<template>
  <div class="space-y-4">
    <WalletCard @charge="openChargeModal" />
    <!-- PaymentForm and ExchangeModal will be added later -->
    <TransactionList />
    <ChargeModal
      v-model:show="showCharge"
      :currency="chargeCurrency"
    />
  </div>
</template>
