<script setup>
import { computed } from 'vue'
import { useWalletStore } from '../stores/wallet.js'
import { useMoney } from '../composables/useMoney.js'

const emit = defineEmits(['charge', 'exchange'])

const walletStore = useWalletStore()
const { formatAmount } = useMoney()

const currencyFlags = { KRW: '\u{1F1F0}\u{1F1F7}', USD: '\u{1F1FA}\u{1F1F8}', JPY: '\u{1F1EF}\u{1F1F5}', EUR: '\u{1F1EA}\u{1F1FA}' }
const getFlag = (currency) => currencyFlags[currency] || '\u{1F4B1}'

const hasBalance = computed(() => walletStore.balances.length > 0)
</script>

<template>
  <div class="bg-white rounded-2xl shadow-sm p-5 border border-gray-100">
    <!-- Header -->
    <div class="flex items-center justify-between mb-4">
      <h2 class="text-base font-bold text-gray-800 flex items-center gap-2">
        <span>💰</span> 내 지갑
      </h2>
      <span
        v-if="walletStore.loading"
        class="text-xs text-gray-400 animate-pulse"
      >
        불러오는 중...
      </span>
    </div>

    <!-- Loading Skeleton -->
    <template v-if="walletStore.loading && !hasBalance">
      <div v-for="i in 3" :key="i" class="flex items-center justify-between py-3 border-b border-gray-50 last:border-0 animate-pulse">
        <div class="flex items-center gap-3">
          <div class="w-8 h-8 rounded-full bg-gray-200"></div>
          <div>
            <div class="h-4 w-12 bg-gray-200 rounded mb-1"></div>
            <div class="h-3 w-20 bg-gray-100 rounded"></div>
          </div>
        </div>
        <div class="h-4 w-24 bg-gray-200 rounded"></div>
      </div>
    </template>

    <!-- Balance List -->
    <template v-else>
      <div
        v-for="bal in walletStore.balances"
        :key="bal.currency"
        class="flex items-center justify-between py-3 border-b border-gray-50 last:border-0"
      >
        <!-- Currency Info -->
        <div class="flex items-center gap-3">
          <span class="text-2xl">{{ getFlag(bal.currency) }}</span>
          <div>
            <p class="text-sm font-semibold text-gray-800">{{ bal.currency }}</p>
            <p class="text-xs text-gray-400">{{ formatAmount(bal.amount, bal.currency) }}</p>
          </div>
        </div>

        <!-- Amount + Action -->
        <div class="flex items-center gap-2">
          <span class="text-sm font-bold text-gray-700">
            {{ formatAmount(bal.amount, bal.currency) }}
          </span>
          <button
            v-if="bal.currency === 'KRW'"
            class="text-xs px-2.5 py-1 rounded-full bg-yellow-50 text-yellow-600 border border-yellow-200 hover:bg-yellow-100 transition-colors font-medium"
            @click="emit('charge', bal.currency)"
          >
            충전
          </button>
          <button
            v-else
            class="text-xs px-2.5 py-1 rounded-full bg-blue-50 text-blue-600 border border-blue-200 hover:bg-blue-100 transition-colors font-medium"
            @click="emit('exchange', bal.currency)"
          >
            환전
          </button>
        </div>
      </div>

      <!-- Error State -->
      <div v-if="walletStore.error" class="mt-3 text-xs text-red-500 flex items-center gap-1">
        <span>⚠️</span> {{ walletStore.error }}
      </div>
    </template>
  </div>
</template>
