// Notification system - generates alerts based on store state
export function getNotifications(data) {
  const notifs = []
  const now = Date.now()
  const dayMs = 86400000

  // 1. Agendamentos de hoje
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const tomorrow = today.getTime() + dayMs
  const todaysAppts = (data.appointments || []).filter(a => {
    const t = new Date(a.date || a.at || a.startAt || 0).getTime()
    return t >= today.getTime() && t < tomorrow && a.status !== 'concluido' && a.status !== 'cancelado'
  })
  if (todaysAppts.length > 0) {
    notifs.push({
      id: 'appts-today',
      type: 'info',
      icon: 'calendar',
      title: `${todaysAppts.length} agendamento${todaysAppts.length > 1 ? 's' : ''} hoje`,
      body: 'Veja a agenda para os detalhes',
      ts: now,
    })
  }

  // 2. Ordens atrasadas (createdAt > 7 dias, não concluídas)
  const overdueJobs = (data.jobs || []).filter(j => {
    if (j.status === 'concluido' || j.status === 'cancelado') return false
    const created = new Date(j.createdAt || 0).getTime()
    return (now - created) > 7 * dayMs
  })
  overdueJobs.forEach(j => {
    const client = data.clients.find(c => c.id === j.clientId)
    notifs.push({
      id: `job-overdue-${j.id}`,
      type: 'warn',
      icon: 'wrench',
      title: `Ordem #${j.id} atrasada`,
      body: `${j.title} — ${client?.name || 'Cliente'} há mais de 7 dias`,
      ts: now,
      link: 'jobs',
    })
  })

  // 3. Stock crítico
  const lowStock = (data.inventory || []).filter(p => p.qty <= p.min)
  if (lowStock.length > 0) {
    notifs.push({
      id: 'stock-low',
      type: 'warn',
      icon: 'package',
      title: `${lowStock.length} ${lowStock.length === 1 ? 'item em baixo stock' : 'itens em baixo stock'}`,
      body: lowStock.slice(0, 3).map(p => p.name).join(', ') + (lowStock.length > 3 ? '…' : ''),
      ts: now,
      link: 'inventory',
    })
  }

  // 4. Faturas vencidas (status !== pago, emitidas há mais de 30 dias)
  const overdueInvoices = (data.invoices || []).filter(inv => {
    if (inv.status === 'pago' || inv.status === 'anulado') return false
    const issued = new Date(inv.issuedAt || 0).getTime()
    return (now - issued) > 30 * dayMs
  })
  if (overdueInvoices.length > 0) {
    const total = overdueInvoices.reduce((s, inv) => s + (inv.total || 0), 0)
    notifs.push({
      id: 'invoices-overdue',
      type: 'bad',
      icon: 'receipt',
      title: `${overdueInvoices.length} fatura${overdueInvoices.length > 1 ? 's' : ''} em atraso`,
      body: `Total em dívida: ${total.toFixed(2)} €`,
      ts: now,
      link: 'invoices',
    })
  }

  // 5. Faturas a pagar hoje
  const dueToday = (data.invoices || []).filter(inv => {
    if (inv.status === 'pago' || inv.status === 'anulado') return false
    if (!inv.dueDate) return false
    const d = new Date(inv.dueDate).getTime()
    return d >= today.getTime() && d < tomorrow
  })
  if (dueToday.length > 0) {
    notifs.push({
      id: 'invoices-due-today',
      type: 'info',
      icon: 'receipt',
      title: `${dueToday.length} fatura${dueToday.length > 1 ? 's' : ''} vence${dueToday.length > 1 ? 'm' : ''} hoje`,
      body: 'Confirme o pagamento',
      ts: now,
      link: 'invoices',
    })
  }

  return notifs
}
