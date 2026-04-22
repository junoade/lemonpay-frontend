# LemonPay API Contract

## Base URL
- Dev (Mock): Uses in-memory mock data
- Dev (Backend): http://localhost:8080/api/v1
- Prod: TBD

## Authentication
All requests require: `Authorization: Bearer <jwt_token>`

## Endpoints

### Wallet

**Base URL**: `/api/v1/wallets`

> **Notes:**
> - walletId, memberId는 UUID 타입 (String)
> - amount는 BigDecimal (소수점 4자리)
> - 인증 미구현 상태 → memberId는 임시로 Request Body에 포함 (TODO: JWT 전환 예정)
> - currency 검증: 양수 여부만 API 레벨에서 검증, 통화별 최소금액은 도메인 레벨

#### GET /api/v1/wallets/{walletId}/balances
Response:
```json
{
  "walletId": "550e8400-e29b-41d4-a716-446655440000",
  "balances": [
    { "currency": "KRW", "amount": 50000.0000 },
    { "currency": "USD", "amount": 100.0000 }
  ]
}
```

#### POST /api/v1/wallets/{walletId}/charge
Request:
```json
{
  "memberId": "650e8400-e29b-41d4-a716-446655440000",
  "currency": "KRW",
  "amount": 10000
}
```
Response:
```json
{
  "walletId": "550e8400-e29b-41d4-a716-446655440000",
  "currency": "KRW",
  "chargedAmount": 10000.0000,
  "balance": { "currency": "KRW", "amount": 60000.0000 }
}
```

### Payment

#### POST /payment
Request:
```json
{
  "currency": "USD",
  "amount": 7.99,
  "merchantId": "amazon",
  "merchantName": "Amazon"
}
```
Response:
```json
{
  "success": true,
  "transactionId": "TXN-1234567890",
  "status": "COMPLETED"
}
```

#### GET /payment/transactions?page=0&size=20
Response:
```json
{
  "content": [
    {
      "id": 1,
      "type": "PAYMENT",
      "amount": 7.99,
      "currency": "USD",
      "direction": "DEBIT",
      "merchant": "Amazon",
      "createdAt": "2024-01-01T10:30:00Z"
    }
  ],
  "totalElements": 1
}
```

### Exchange

#### GET /exchange/rate?from=KRW&to=USD
Response:
```json
{
  "from": "KRW",
  "to": "USD",
  "rate": 0.00074,
  "rateSource": "REALTIME",
  "updatedAt": "2024-01-01T10:00:00Z"
}
```

#### POST /exchange
Request:
```json
{
  "fromCurrency": "KRW",
  "toCurrency": "USD",
  "fromAmount": 10000
}
```
Response:
```json
{
  "success": true,
  "fromAmount": 10000,
  "toCurrency": "USD",
  "toAmount": 7.40,
  "rate": 0.00074
}
```
