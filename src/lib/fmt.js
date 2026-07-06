export const fmt = {
  money(n, currency = 'EUR') {
    if (n == null || isNaN(n)) return '—'
    return new Intl.NumberFormat('pt-PT', { style: 'currency', currency, minimumFractionDigits: 2 }).format(n)
  },
  date(d) {
    if (!d) return '—'
    const x = new Date(d)
    if (isNaN(x)) return d
    return x.toLocaleDateString('pt-PT', { day: '2-digit', month: '2-digit', year: 'numeric' })
  },
  dateShort(d) {
    if (!d) return '—'
    return new Date(d).toLocaleDateString('pt-PT', { day: '2-digit', month: 'short' })
  },
  time(d) {
    if (!d) return '—'
    return new Date(d).toLocaleTimeString('pt-PT', { hour: '2-digit', minute: '2-digit' })
  },
  relTime(d) {
    if (!d) return '—'
    const ms = Date.now() - new Date(d).getTime()
    const day = 86400000
    if (ms < day) return 'hoje'
    if (ms < 2 * day) return 'ontem'
    const days = Math.floor(ms / day)
    if (days < 30) return `há ${days} dias`
    const months = Math.floor(days / 30)
    if (months < 12) return `há ${months} meses`
    return `há ${Math.floor(months / 12)} anos`
  },
}
