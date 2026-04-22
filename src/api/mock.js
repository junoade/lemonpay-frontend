// Mock delay helper
const delay = (ms = 300) => new Promise(resolve => setTimeout(resolve, ms))

// Mock data
const MOCK_WALLET_ID = '550e8400-e29b-41d4-a716-446655440000'

const mockBalances = [
  { currency: 'KRW', amount: 50000.0000 },
  { currency: 'USD', amount: 100.0000 },
  { currency: 'JPY', amount: 0.0000 },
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
  getBalances: async () => {
    await delay()
    return { walletId: MOCK_WALLET_ID, balances: mockBalances }
  },
  charge: async (currency, amount) => {
    await delay(500)
    const bal = mockBalances.find(b => b.currency === currency)
    if (bal) bal.amount += amount
    mockTransactions.unshift({
      id: Date.now(),
      type: 'CHARGE',
      amount,
      currency,
      direction: 'CREDIT',
      createdAt: new Date().toISOString(),
    })
    return {
      walletId: MOCK_WALLET_ID,
      currency,
      chargedAmount: amount,
      balance: { currency, amount: bal ? bal.amount : amount },
    }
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
