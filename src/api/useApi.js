// src/api/useApi.js
// Toggles between mock API and real backend API
// Set VITE_USE_MOCK=true in .env to use mock data
import { mockApi } from './mock.js'
import { walletApi } from './wallet.js'
import { paymentApi } from './payment.js'
import { exchangeApi } from './exchange.js'

const useMock = import.meta.env.VITE_USE_MOCK !== 'false'

export const api = useMock
  ? mockApi
  : {
      ...walletApi,
      ...paymentApi,
      ...exchangeApi,
    }

export const isMockMode = useMock
