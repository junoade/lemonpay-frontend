import api from './index.js'

// TODO: walletId/memberId는 인증 구현 전까지 임시 하드코딩
// JWT 전환 시 토큰에서 추출하도록 변경 예정
const TEMP_WALLET_ID = '550e8400-e29b-41d4-a716-446655440000'
const TEMP_MEMBER_ID = '650e8400-e29b-41d4-a716-446655440000'

export const walletApi = {
  getBalances: (walletId = TEMP_WALLET_ID) =>
    api.get(`/v1/wallets/${walletId}/balances`),
  charge: (currency, amount, walletId = TEMP_WALLET_ID, memberId = TEMP_MEMBER_ID) =>
    api.post(`/v1/wallets/${walletId}/charge`, { memberId, currency, amount }),
}
