// Mock delay helper
const delay = (ms = 300) => new Promise(resolve => setTimeout(resolve, ms))

// Mock data
const mockWallet = {
  id: 1,
  memberId: 1,
  status: 'ACTIVE',
}

const mockBalances = [
  { currency: 'KRW', balance: 50000, symbol: '₩', flag: '🇰🇷' },
  { currency: 'USD', balance: 100.00, symbol: '$', flag: '🇺🇸' },
  { currency: 'JPY', balance: 0, symbol: '¥', flag: '🇯🇵' },
]

const mockTransactions = [
  { id: 1, type: 'PAYMENT', amount: 7.99, currency: 'USD', direction: 'DEBIT', merchant: 'Amazon', createdAt: new Date(Date.now() - 5*60*1000).toISOString() },
  { id: 2, type: 'EXCHANGE', fromAmount: 10000, fromCurrency: 'KRW', toAmount: 7.40, toCurrency: 'USD', direction: 'DEBIT', createdAt: new Date(Date.now() - 10*60*1000).toISOString() },
  { id: 3, type: 'CHARGE', amount: 50000, currency: 'KRW', direction: 'CREDIT', createdAt: new Date(Date.now() - 30*60*1000).toISOString() },
]

const mockRates = {
  'KRW-USD': 0.00074,
  'KRW-JPY': 0.11,
  'USD-KRW': 1350,
  'USD-JPY': 149,
  'JPY-KRW': 9.1,
  'JPY-USD': 0.0067,
}

export const mockApi = {
  getWallet: async () => { await delay(); return mockWallet },
  getBalances: async () => { await delay(); return mockBalances },
  charge: async (currency, amount) => {
    await delay(500)
    const bal = mockBalances.find(b => b.currency === currency)
    if (bal) bal.balance += amount
    return { success: true }
  },
  getTransactions: async () => { await delay(); return { content: mockTransactions, totalElements: mockTransactions.length } },
  getRate: async (from, to) => {
    await delay(200)
    const rate = mockRates[`${from}-${to}`]
    if (!rate) throw new Error(`환율 정보를 찾을 수 없습니다: ${from}-${to}`)
    return { from, to, rate, rateSource: 'MOCK', updatedAt: new Date().toISOString() }
  },
  exchange: async ({ fromCurrency, toCurrency, fromAmount }) => {
    await delay(500)
    const rate = mockRates[`${fromCurrency}-${toCurrency}`]
    const toAmount = fromAmount * rate
    return { success: true, fromAmount, toCurrency, toAmount, rate }
  },
  pay: async (payload) => {
    await delay(800)
    return { success: true, transactionId: `TXN-${Date.now()}`, ...payload }
  },
}
