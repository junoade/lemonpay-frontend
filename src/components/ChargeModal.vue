<script setup>
import { ref, computed } from 'vue'
import { useWalletStore } from '../stores/wallet.js'
import { useMoney } from '../composables/useMoney.js'

const props = defineProps({
  show: { type: Boolean, default: false },
  currency: { type: String, default: 'KRW' },
})
const emit = defineEmits(['update:show', 'completed'])

const walletStore = useWalletStore()
const { formatAmount } = useMoney()

const amount = ref(null)
const charging = ref(false)
const errorMsg = ref('')

const quickAmounts = [10000, 30000, 50000, 100000]

const isValid = computed(() => {
  const val = amount.value
  return val && Number.isInteger(val) && val >= 1000 && val <= 1000000
})

const validationMsg = computed(() => {
  if (!amount.value) return ''
  if (!Number.isInteger(amount.value)) return '정수 금액만 입력할 수 있습니다.'
  if (amount.value < 1000) return '최소 충전 금액은 1,000원입니다.'
  if (amount.value > 1000000) return '최대 충전 금액은 1,000,000원입니다.'
  return ''
})

function selectQuickAmount(val) {
  const current = amount.value || 0
  amount.value = Math.min(current + val, 1000000)
  errorMsg.value = ''
}

function onInput(e) {
  const raw = e.target.value.replace(/[^0-9]/g, '')
  amount.value = raw ? parseInt(raw, 10) : null
  errorMsg.value = ''
}

async function handleCharge() {
  if (!isValid.value || charging.value) return
  charging.value = true
  errorMsg.value = ''
  try {
    await walletStore.charge(props.currency, amount.value)
    emit('completed', { currency: props.currency, amount: amount.value })
    close()
  } catch (e) {
    errorMsg.value = e.message || '충전에 실패했습니다. 잠시 후 다시 시도해주세요.'
  } finally {
    charging.value = false
  }
}

function close() {
  amount.value = null
  errorMsg.value = ''
  emit('update:show', false)
}
</script>

<template>
  <Teleport to="body">
    <Transition name="modal">
      <div
        v-if="show"
        class="fixed inset-0 z-50 flex items-end sm:items-center justify-center"
        @click.self="close"
      >
        <!-- Backdrop -->
        <div class="absolute inset-0 bg-black/40" @click="close" />

        <!-- Modal -->
        <div class="relative bg-white rounded-t-2xl sm:rounded-2xl w-full sm:max-w-md mx-auto p-6 shadow-xl z-10">
          <!-- Header -->
          <div class="flex items-center justify-between mb-5">
            <h3 class="text-lg font-bold text-gray-800">KRW 충전</h3>
            <button
              class="text-gray-400 hover:text-gray-600 transition-colors text-xl leading-none"
              @click="close"
              aria-label="닫기"
            >
              &times;
            </button>
          </div>

          <!-- Current Balance -->
          <div class="bg-gray-50 rounded-xl px-4 py-3 mb-5">
            <p class="text-xs text-gray-400 mb-1">현재 잔액</p>
            <p class="text-lg font-bold text-gray-800">
              {{ formatAmount(walletStore.getBalance(currency), currency) }}
            </p>
          </div>

          <!-- Quick Amount Buttons -->
          <div class="grid grid-cols-4 gap-2 mb-4">
            <button
              v-for="qa in quickAmounts"
              :key="qa"
              class="py-2 rounded-lg text-sm font-medium bg-gray-100 text-gray-600 hover:bg-gray-200 active:bg-yellow-400 active:text-white transition-colors"
              @click="selectQuickAmount(qa)"
            >
              +{{ (qa / 10000).toFixed(0) }}만
            </button>
          </div>

          <!-- Amount Input -->
          <div class="mb-4">
            <div class="relative">
              <input
                type="text"
                inputmode="numeric"
                :value="amount ? amount.toLocaleString('ko-KR') : ''"
                @input="onInput"
                placeholder="금액을 입력하세요"
                class="w-full border rounded-xl px-4 py-3 pr-12 text-right text-lg font-semibold focus:outline-none focus:ring-2 focus:ring-yellow-300 focus:border-yellow-400 transition-colors"
                :class="validationMsg ? 'border-red-300' : 'border-gray-200'"
                :disabled="charging"
              />
              <span class="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 text-sm">원</span>
            </div>
            <p v-if="validationMsg" class="mt-1.5 text-xs text-red-500">{{ validationMsg }}</p>
            <div v-else-if="amount" class="mt-1.5 flex items-center justify-between">
              <p class="text-xs text-gray-400">
                충전 후 잔액: {{ formatAmount(walletStore.getBalance(currency) + amount, currency) }}
              </p>
              <button
                type="button"
                class="text-xs text-red-400 hover:text-red-600 font-medium transition-colors"
                @click="amount = null; errorMsg = ''"
                aria-label="금액 다시 입력"
              >
                ↺ 다시 입력
              </button>
            </div>
          </div>

          <!-- Error Message -->
          <div v-if="errorMsg" class="mb-4 px-3 py-2 bg-red-50 border border-red-200 rounded-lg">
            <p class="text-sm text-red-600">{{ errorMsg }}</p>
          </div>

          <!-- Action Buttons -->
          <div class="flex gap-3">
            <button
              class="flex-1 py-3 rounded-xl text-sm font-medium border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors"
              :disabled="charging"
              @click="close"
            >
              취소
            </button>
            <button
              class="flex-1 py-3 rounded-xl text-sm font-bold transition-colors"
              :class="isValid && !charging
                ? 'bg-yellow-400 text-white hover:bg-yellow-500'
                : 'bg-gray-200 text-gray-400 cursor-not-allowed'"
              :disabled="!isValid || charging"
              @click="handleCharge"
            >
              <span v-if="charging" class="flex items-center justify-center gap-2">
                <span class="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                처리 중...
              </span>
              <span v-else>충전하기</span>
            </button>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.modal-enter-active,
.modal-leave-active {
  transition: opacity 0.2s ease;
}
.modal-enter-active .relative,
.modal-leave-active .relative {
  transition: transform 0.2s ease;
}
.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}
.modal-enter-from .relative {
  transform: translateY(1rem);
}
</style>
