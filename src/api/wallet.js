import api from './index.js'

export const walletApi = {
  getWallet: () => api.get('/wallet'),
  getBalances: () => api.get('/wallet/balances'),
  charge: (currency, amount) => api.post('/wallet/charge', { currency, amount }),
}
