# LemonPay API Contract

## Base URL
- Dev (Mock): Uses in-memory mock data
- Dev (Backend): http://localhost:8080/api
- Prod: TBD

## Authentication
All requests require: `Authorization: Bearer <jwt_token>`

## Endpoints

### Wallet

#### GET /wallet/balances
Response:
```json
[
  { "currency": "KRW", "balance": 50000.0, "symbol": "₩", "flag": "🇰🇷" },
  { "currency": "USD", "balance": 100.00, "symbol": "$", "flag": "🇺🇸" },
  { "currency": "JPY", "balance": 0.0, "symbol": "¥", "flag": "🇯🇵" }
]
```

#### POST /wallet/charge
Request: `{ "currency": "KRW", "amount": 10000 }`
Response: `{ "success": true }`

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
