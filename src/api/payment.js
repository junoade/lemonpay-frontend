import api from './index.js'

export const paymentApi = {
  pay: (payload) => api.post('/payment', payload),
  getTransactions: (page = 0, size = 20) =>
    api.get('/payment/transactions', { params: { page, size } }),
}
