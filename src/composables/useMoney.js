export function useMoney() {
  const formatAmount = (amount, currency) => {
    const formatters = {
      KRW: new Intl.NumberFormat('ko-KR', { style: 'currency', currency: 'KRW', maximumFractionDigits: 0 }),
      USD: new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }),
      JPY: new Intl.NumberFormat('ja-JP', { style: 'currency', currency: 'JPY', maximumFractionDigits: 0 }),
      EUR: new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' }),
    }
    return formatters[currency]?.format(amount) ?? `${amount} ${currency}`
  }

  const formatRate = (rate, from, to) => {
    return `${from} 1 = ${to} ${rate.toFixed(to === 'KRW' ? 0 : 4)}`
  }

  return { formatAmount, formatRate }
}
