# LemonPay Frontend

![Vue](https://img.shields.io/badge/Vue-3.5-4FC08D?logo=vuedotjs&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-7.x-646CFF?logo=vite&logoColor=white)
![Pinia](https://img.shields.io/badge/Pinia-3.x-F7DC6F?logo=pinia&logoColor=black)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4.x-06B6D4?logo=tailwindcss&logoColor=white)
![Axios](https://img.shields.io/badge/Axios-1.x-5A29E4?logo=axios&logoColor=white)

**LemonPay** 멀티통화 간편결제 시스템의 프론트엔드입니다.
KRW 기반 지갑으로 USD·JPY 가맹점에서 실시간 환율로 결제하는 핀테크 토이 프로젝트입니다.


## 개요

LemonPay에서 사용자는 다음 기능을 사용할 수 있습니다.

- KRW·USD·JPY 멀티통화 잔액을 단일 대시보드에서 조회
- KRW 잔액 충전 (top-up)
- 실시간(또는 Mock) 환율로 KRW → USD/JPY 환전
- 외화로 가맹점 결제 (KRW 잔액 기준 정산)
- 상대 시간(relative timestamp) 기반 거래 내역 조회

프론트엔드는 Mock API 레이어를 통해 **백엔드 없이도 독립 실행**이 가능하도록 설계되어, 백엔드 팀과 병렬 개발을 지원합니다.


## 아키텍처

```
┌─────────────────────────────────────────────────────────┐
│                        Views                            │
│              src/views/Dashboard.vue                    │
└────────────────────────┬────────────────────────────────┘
                         │  반응형 상태 바인딩
┌────────────────────────▼────────────────────────────────┐
│                  Pinia Stores                           │
│   stores/wallet.js          stores/exchange.js          │
│   · balances[]              · rates{} (인메모리 캐시)    │
│   · transactions[]          · fetchRate(from, to)       │
│   · charge()                · exchange()                │
└────────────────────────┬────────────────────────────────┘
                         │  api.* 호출
┌────────────────────────▼────────────────────────────────┐
│                   API Layer (useApi.js)                 │
│                                                         │
│   VITE_USE_MOCK !== 'false'                             │
│         │                                               │
│   ┌─────▼──────┐        ┌──────────────────────────┐   │
│   │  mock.js   │        │  wallet.js / payment.js  │   │
│   │ (인메모리)  │        │  exchange.js (Axios)      │   │
│   └────────────┘        └──────────────────────────┘   │
│      Mock 모드                  Real 모드               │
└─────────────────────────────────────────────────────────┘
                         │
┌────────────────────────▼────────────────────────────────┐
│               공유 Composables                          │
│   composables/useMoney.js    composables/useAsync.js    │
│   · Intl.NumberFormat        · 범용 비동기 래퍼          │
│     (로케일 통화 포맷)          (loading / error / data) │
└─────────────────────────────────────────────────────────┘
```

## 주요 설계 결정

### 1. `VITE_USE_MOCK`을 통한 Mock/Real API 전환

```js
// src/api/useApi.js
const useMock = import.meta.env.VITE_USE_MOCK !== 'false'

export const api = useMock
  ? mockApi
  : { ...walletApi, ...paymentApi, ...exchangeApi }
```

**설계 근거:** 프론트엔드와 백엔드가 병렬로 개발되는 환경에서, 백엔드 의존성 없이 UI를 즉시 실행할 수 있도록 기본값을 Mock 모드로 설정했습니다. 실제 API로 전환할 때 코드 수정 없이 환경 변수 하나만 바꾸면 됩니다. Mock API와 실제 API의 인터페이스가 동일하므로 컴포넌트는 어느 레이어와 통신하는지 알 필요가 없습니다.

기본값을 `=== 'true'`가 아닌 `!== 'false'`로 설정한 이유는, 환경 변수가 정의되지 않은 상황(CI, 신규 개발 머신)에서도 자동으로 Mock 모드로 동작해 **프로덕션 엔드포인트에 의도치 않은 요청이 가는 것을 방지**하기 위함입니다.

### 2. Pinia Composition API Store

```js
// stores/wallet.js (요약)
export const useWalletStore = defineStore('wallet', () => {
  const balances = ref([])
  const loading  = ref(false)

  async function charge(currency, amount) {
    loading.value = true
    await api.charge(currency, amount)
    await fetchBalances()       // 뮤테이션 후 자동 갱신
  }
  ...
})
```

**설계 근거:** Composition API 스타일 Store는 비동기 상태, 로딩 플래그, 사이드 이펙트 체인을 한 곳에 응집시킵니다. `charge → fetchBalances` 체인 구조로 뮤테이션 후 수동 캐시 무효화 없이 UI가 항상 서버 상태를 반영하도록 보장합니다. Options 스타일 Store 대비 action/mutation 보일러플레이트가 제거되고 tree-shaking이 가능합니다.

### 3. 환율 인메모리 캐싱

```js
// stores/exchange.js
async function fetchRate(from, to) {
  const key = `${from}-${to}`
  if (rates.value[key]) return rates.value[key]   // 캐시 히트
  const result = await api.getRate(from, to)
  rates.value[key] = result
  return result
}
```

**설계 근거:** UI의 환율은 표시 및 결제 전 금액 예측에 사용되며, 실제 정산 환율은 백엔드가 트랜잭션 시점에 결정합니다. 세션 내 중복 네트워크 왕복을 방지하기 위해 단순 인메모리 메모이제이션을 적용했습니다. 현재는 TTL이 없으며, Sprint 2에서 configurable staleness threshold를 추가할 예정입니다.

### 4. Spinner 대신 Skeleton UI 선택

`WalletCard`와 `TransactionList` 모두 데이터 로딩 중에 Spinner 오버레이 대신 애니메이션 Skeleton 플레이스홀더를 렌더링합니다.

```html
<!-- WalletCard.vue — 최초 로딩 시에만 Skeleton 표시 -->
<template v-if="walletStore.loading && !hasBalance">
  <div v-for="i in 3" :key="i" class="... animate-pulse">
    <div class="w-8 h-8 rounded-full bg-gray-200"></div>
    ...
  </div>
</template>
```

**설계 근거:** Spinner는 데이터 도착 시 CLS(Cumulative Layout Shift)를 유발합니다. Skeleton은 사용자가 기대하는 레이아웃 구조를 유지해 체감 지연을 줄입니다. `!hasBalance` 가드를 통해 충전 후 재조회 시에는 기존 잔액을 유지한 채 헤더에 "불러오는 중..." 텍스트만 표시하는 방식으로, 카드를 공백으로 만들지 않습니다. 핀테크 서비스에서 흔히 사용되는 UX 패턴입니다.

### 5. `Intl.NumberFormat` 기반 로케일 통화 포맷

```js
// composables/useMoney.js
const formatters = {
  KRW: new Intl.NumberFormat('ko-KR', { style: 'currency', currency: 'KRW', maximumFractionDigits: 0 }),
  USD: new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }),
  JPY: new Intl.NumberFormat('ja-JP', { style: 'currency', currency: 'JPY', maximumFractionDigits: 0 }),
}
```

**설계 근거:** 통화 심볼 하드코딩은 멀티통화 서비스에서 포맷 버그의 주요 원인입니다. `Intl.NumberFormat`은 심볼 위치, 소수점 구분자, 소수 자릿수 규칙을 브라우저 로케일 데이터에 위임합니다.

---

## 디렉토리 구조

```
lemonpay-frontend/
├── index.html
├── vite.config.js                 # Vite + Vue + Tailwind v4 (Vite 플러그인)
├── package.json
└── src/
    ├── main.js                    # 앱 진입점 — Vue + Pinia 마운트
    ├── App.vue                    # 루트 컴포넌트
    ├── style.css                  # Tailwind base import
    │
    ├── api/
    │   ├── useApi.js              # VITE_USE_MOCK 전환 — 통합 `api` 객체 export
    │   ├── mock.js                # 인메모리 Mock (네트워크 딜레이 시뮬레이션 포함)
    │   ├── wallet.js              # 실제 API: GET /wallet/balances, POST /wallet/charge
    │   ├── payment.js             # 실제 API: POST /payment
    │   ├── exchange.js            # 실제 API: GET /exchange/rate, POST /exchange
    │   ├── index.js               # Axios 인스턴스 (인터셉터)
    │   └── API_CONTRACT.md        # 백엔드-프론트엔드 API 계약 문서
    │
    ├── stores/
    │   ├── wallet.js              # 잔액, 거래 내역, 충전 액션
    │   └── exchange.js            # 환율 캐시, 환전 액션
    │
    ├── components/
    │   ├── WalletCard.vue         # 멀티통화 잔액 목록 (Skeleton 로딩 포함)
    │   ├── TransactionList.vue    # 거래 내역 (타입별 금액 포맷)
    │   ├── ExchangeModal.vue      # 환전 다이얼로그
    │   └── PaymentForm.vue        # 가맹점 결제 폼
    │
    ├── composables/
    │   ├── useMoney.js            # Intl.NumberFormat 통화·환율 포맷
    │   └── useAsync.js            # 범용 비동기 래퍼 (loading / error / data)
    │
    └── views/
        └── Dashboard.vue          # 메인 대시보드 — 전체 컴포넌트 조합
```

---

## 시작하기

### 사전 요구사항

| 도구 | 버전 |
|------|------|
| Node.js | >= 18.x |
| npm | >= 9.x |

### 설치

```bash
git clone https://github.com/your-org/lemonpay.git
cd lemonpay/lemonpay-frontend
npm install
```

### 개발 서버 실행 (Mock 모드 — 백엔드 불필요)

```bash
npm run dev
# http://localhost:5173 에서 실행
```

### 개발 서버 실행 (실제 백엔드 연동)

```bash
VITE_USE_MOCK=false VITE_API_URL=http://localhost:8080 npm run dev
```

---

## 환경 변수

| 변수 | 기본값 | 설명 |
|------|--------|------|
| `VITE_API_URL` | `http://localhost:8080` | Spring Boot 백엔드 Base URL |
| `VITE_USE_MOCK` | `true` | `false`로 설정 시 실제 Axios API 호출 활성화 |

로컬 환경 전용 설정은 프로젝트 루트에 `.env.local` 파일을 생성하세요.

```dotenv
VITE_API_URL=http://localhost:8080
VITE_USE_MOCK=false
```

`.env.local`은 Vite의 기본 `.gitignore` 대상이므로 커밋하지 마세요.

---

## 스크립트

| 명령어 | 설명 |
|--------|------|
| `npm run dev` | HMR 포함 Vite 개발 서버 시작 |
| `npm run build` | `dist/`로 프로덕션 빌드 |
| `npm run preview` | 프로덕션 빌드 로컬 미리보기 |

---

## Sprint 로드맵

### Sprint 1 — Foundation (완료)

- [x] Vite + Vue 3 + Pinia + Tailwind CSS v4 프로젝트 세팅
- [x] `VITE_USE_MOCK` 전환 및 네트워크 딜레이 시뮬레이션이 포함된 Mock API 레이어
- [x] `WalletCard` — 멀티통화 잔액 표시 (Skeleton 로딩 UI)
- [x] `TransactionList` — 타입별 금액 포맷이 적용된 거래 내역
- [x] `useMoney` composable — `Intl.NumberFormat` 기반 로케일 통화 포맷
- [x] `useAsync` composable — 재사용 가능한 비동기 상태 래퍼
- [x] `exchange` Store의 환율 인메모리 캐시

### Sprint 2 — UX 고도화 (예정)

- [ ] 환율 캐시 TTL 및 stale-while-revalidate 전략
- [ ] 충전·환전 뮤테이션의 Optimistic UI 업데이트
- [ ] 거래 결과 Toast / Snackbar 알림 시스템
- [ ] 클라이언트 사이드 폼 유효성 검사 및 에러 메시지
- [ ] Vue Router 도입 — Dashboard, 거래 내역, 설정 전용 라우트

### Sprint 3 — 프로덕션 준비 (예정)

- [ ] Spring Boot 백엔드 실제 API 연동
- [ ] JWT 기반 인증 플로우 (로그인 / 자동 토큰 갱신)
- [ ] Vitest + Vue Test Utils Store·Composable 단위 테스트
- [ ] Playwright E2E 핵심 결제 플로우 스모크 테스트
- [ ] 번들 분석 및 라우트 단위 코드 스플리팅
- [ ] PWA manifest + Service Worker (오프라인 잔액 조회)

---

## 라이선스

포트폴리오 및 학습 목적의 프로젝트입니다.
