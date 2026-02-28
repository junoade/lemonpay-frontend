<script setup>
import { useWalletStore } from '../stores/wallet.js'
import { useMoney } from '../composables/useMoney.js'

const walletStore = useWalletStore()
const { formatAmount } = useMoney()

const typeConfig = {
  PAYMENT: { icon: '💳', label: '결제', colorClass: 'text-red-500' },
  EXCHANGE: { icon: '💱', label: '환전', colorClass: 'text-blue-500' },
  CHARGE: { icon: '💵', label: '충전', colorClass: 'text-green-500' },
}

function relativeTime(dateStr) {
  const diff = Math.floor((Date.now() - new Date(dateStr)) / 1000)
  if (diff < 60) return `${diff}초 전`
  if (diff < 3600) return `${Math.floor(diff / 60)}분 전`
  if (diff < 86400) return `${Math.floor(diff / 3600)}시간 전`
  return new Date(dateStr).toLocaleDateString('ko-KR')
}

function getAmountDisplay(tx) {
  if (tx.type === 'EXCHANGE') {
    return `-${formatAmount(tx.fromAmount, tx.fromCurrency)} → +${formatAmount(tx.toAmount, tx.toCurrency)}`
  }
  const sign = tx.direction === 'CREDIT' ? '+' : '-'
  return `${sign}${formatAmount(tx.amount, tx.currency)}`
}

function getAmountClass(tx) {
  if (tx.type === 'EXCHANGE') return 'text-blue-600'
  return tx.direction === 'CREDIT' ? 'text-green-600' : 'text-red-600'
}
</script>

<template>
  <div class="bg-white rounded-2xl shadow-sm p-5 border border-gray-100">
    <!-- Header -->
    <h2 class="text-base font-bold text-gray-800 flex items-center gap-2 mb-4">
      <span>📜</span> 거래 내역
    </h2>

    <!-- Loading -->
    <template v-if="walletStore.loading && walletStore.transactions.length === 0">
      <div v-for="i in 3" :key="i" class="flex items-center gap-3 py-3 border-b border-gray-50 last:border-0 animate-pulse">
        <div class="w-8 h-8 rounded-full bg-gray-100"></div>
        <div class="flex-1">
          <div class="h-4 w-20 bg-gray-200 rounded mb-1"></div>
          <div class="h-3 w-16 bg-gray-100 rounded"></div>
        </div>
        <div class="h-4 w-16 bg-gray-200 rounded"></div>
      </div>
    </template>

    <!-- Empty State -->
    <div
      v-else-if="walletStore.transactions.length === 0"
      class="text-center py-8 text-gray-400"
    >
      <p class="text-3xl mb-2">📭</p>
      <p class="text-sm">거래 내역이 없습니다.</p>
    </div>

    <!-- Transaction Items -->
    <template v-else>
      <div
        v-for="tx in walletStore.transactions"
        :key="tx.id"
        class="flex items-center gap-3 py-3 border-b border-gray-50 last:border-0"
      >
        <!-- Icon -->
        <div class="w-9 h-9 rounded-full bg-gray-50 flex items-center justify-center text-lg shrink-0">
          {{ typeConfig[tx.type]?.icon ?? '📄' }}
        </div>

        <!-- Info -->
        <div class="flex-1 min-w-0">
          <p class="text-sm font-semibold text-gray-800 truncate">
            {{ typeConfig[tx.type]?.label }}
            <span v-if="tx.merchant" class="text-gray-400 font-normal">· {{ tx.merchant }}</span>
          </p>
          <p class="text-xs text-gray-400">{{ relativeTime(tx.createdAt) }}</p>
        </div>

        <!-- Amount -->
        <span :class="['text-sm font-bold shrink-0', getAmountClass(tx)]">
          {{ getAmountDisplay(tx) }}
        </span>
      </div>
    </template>
  </div>
</template>
