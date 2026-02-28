import api from './index.js'

export const exchangeApi = {
  getRate: (from, to) => api.get('/exchange/rate', { params: { from, to } }),
  exchange: (payload) => api.post('/exchange', payload),
}
