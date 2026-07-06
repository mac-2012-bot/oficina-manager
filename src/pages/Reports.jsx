import { useMemo, useState } from 'react'
import { Ico } from '../components/Ico'
import { fmt } from '../lib/fmt'

const fmtCurrency = (n) => fmt.money(n)
const fmtDate = (d) => fmt.date(d)

// Generate CSV from array of objects
function toCSV(rows, columns) {
  const header = columns.map(c => `"${c.label}"`).join(';')
  const body = rows.map(r => columns.map(c => {
    let v = typeof c.value === 'function' ? c.value(r) : r[c.key]
    if (v == null) v = ''
    v = String(v).replace(/"/g, '""')
    return `"${v}"`
  }).join(';')).join('\n')
  return header + '\n' + body
}

function downloadFile(content, filename, mime) {
  const blob = new Blob(['\ufeff' + content], { type: mime + ';charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

function printSection(title, html) {
  const w = window.open('', '_blank', 'width=900,height=700')
  w.document.write(`<!doctype html>
<html><head>
<meta charset="utf-8">
<title>${title}</title>
<style>
  * { box-sizing: border-box; }
  body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; color: #1a1a1a; margin: 0; padding: 32px; background: #fff; }
  h1 { font-size: 22px; margin: 0 0 4px; color: #0f172a; }
  .sub { color: #64748b; font-size: 13px; margin-bottom: 24px; }
  .meta { display: flex; gap: 24px; flex-wrap: wrap; margin-bottom: 24px; padding: 16px; background: #f8fafc; border-radius: 8px; font-size: 13px; }
  .meta div { display: flex; flex-direction: column; gap: 2px; }
  .meta label { color: #64748b; font-size: 11px; text-transform: uppercase; letter-spacing: 0.5px; }
  .meta strong { color: #0f172a; font-size: 14px; }
  table { width: 100%; border-collapse: collapse; font-size: 12px; }
  th { text-align: left; padding: 10px 8px; background: #0f172a; color: #fff; font-weight: 600; text-transform: uppercase; font-size: 11px; letter-spacing: 0.5px; }
  td { padding: 10px 8px; border-bottom: 1px solid #e2e8f0; }
  tr:nth-child(even) td { background: #f8fafc; }
  tfoot td { font-weight: 700; background: #0f172a !important; color: #fff; }
  .footer { margin-top: 32px; padding-top: 16px; border-top: 1px solid #e2e8f0; display: flex; justify-content: space-between; font-size: 11px; color: #94a3b8; }
  @media print { body { padding: 16px; } .no-print { display: none; } }
</style>
</head><body>${html}<div class="no-print" style="margin-top: 24px; text-align: center;"><button onclick="window.print()" style="background: #0f172a; color: #fff; border: 0; padding: 10px 24px; border-radius: 6px; cursor: pointer; font-size: 14px;">Imprimir / Guardar PDF</button></div></body></html>`)
  w.document.close()
}

export function Reports({ data, toast }) {
  const [period, setPeriod] = useState('30') // days
  const [status, setStatus] = useState('all')
  const [preview, setPreview] = useState(null)

  const days = parseInt(period, 10) || 30
  const since = useMemo(() => {
    const d = new Date()
    d.setDate(d.getDate() - days)
    return d.getTime()
  }, [days])

  const inPeriod = (ts) => {
    if (!ts) return true
    return ts >= since
  }

  // Filter jobs
  const filteredJobs = useMemo(() => {
    return (data.jobs || []).filter(j => {
      if (status !== 'all' && j.status !== status) return false
      return inPeriod(j.createdAt)
    })
  }, [data.jobs, status, since])

  // Filter invoices
  const filteredInvoices = useMemo(() => {
    return (data.invoices || []).filter(inv => inPeriod(inv.issuedAt))
  }, [data.invoices, since])

  // Compute KPIs
  const kpis = useMemo(() => {
    const revenue = filteredInvoices
      .filter(inv => inv.status === 'pago')
      .reduce((s, inv) => s + (inv.total || 0), 0)
    const pending = filteredInvoices
      .filter(inv => inv.status !== 'pago' && inv.status !== 'anulado')
      .reduce((s, inv) => s + (inv.total || 0), 0)
    const jobsConcluidos = filteredJobs.filter(j => j.status === 'concluido').length
    const jobsCancelados = filteredJobs.filter(j => j.status === 'cancelado').length
    const ticketMedio = filteredInvoices.length > 0
      ? filteredInvoices.reduce((s, inv) => s + (inv.total || 0), 0) / filteredInvoices.length
      : 0
    return { revenue, pending, jobsConcluidos, jobsCancelados, ticketMedio, total: filteredInvoices.length }
  }, [filteredJobs, filteredInvoices])

  // Top clients by revenue
  const topClients = useMemo(() => {
    const map = new Map()
    filteredInvoices.forEach(inv => {
      const id = inv.clientId
      map.set(id, (map.get(id) || 0) + (inv.total || 0))
    })
    return Array.from(map.entries())
      .map(([id, total]) => ({
        client: data.clients.find(c => c.id === id),
        total,
      }))
      .filter(x => x.client)
      .sort((a, b) => b.total - a.total)
      .slice(0, 10)
  }, [filteredInvoices, data.clients])

  // Top services
  const topServices = useMemo(() => {
    const map = new Map()
    filteredJobs.forEach(j => (j.items || []).forEach(item => {
      const key = item.name || item.serviceId
      const val = item.total || item.price || 0
      map.set(key, (map.get(key) || 0) + val)
    }))
    return Array.from(map.entries())
      .map(([name, total]) => ({ name, total }))
      .sort((a, b) => b.total - a.total)
      .slice(0, 10)
  }, [filteredJobs])

  // Revenue by month (last 6)
  const monthlyRevenue = useMemo(() => {
    const buckets = {}
    const now = new Date()
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
      const k = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
      buckets[k] = { label: d.toLocaleDateString('pt-PT', { month: 'short' }), revenue: 0, count: 0 }
    }
    filteredInvoices.forEach(inv => {
      if (inv.status === 'anulado') return
      const d = new Date(inv.issuedAt)
      const k = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
      if (buckets[k]) {
        buckets[k].revenue += inv.total || 0
        buckets[k].count += 1
      }
    })
    return Object.entries(buckets).map(([k, v]) => ({ month: k, ...v }))
  }, [filteredInvoices])

  // Stock critical
  const stockCritical = useMemo(() => {
    return (data.inventory || []).filter(p => p.qty <= p.min)
  }, [data.inventory])

  const exportJobsCSV = () => {
    const cols = [
      { key: 'id', label: 'ID' },
      { key: 'title', label: 'Título' },
      { key: 'client', label: 'Cliente', value: r => data.clients.find(c => c.id === r.clientId)?.name || '—' },
      { key: 'vehicle', label: 'Viatura', value: r => {
        const v = data.vehicles.find(v => v.id === r.vehicleId)
        return v ? `${v.plate} · ${v.model}` : '—'
      }},
      { key: 'status', label: 'Estado' },
      { key: 'createdAt', label: 'Data', value: r => fmtDate(r.createdAt) },
      { key: 'total', label: 'Total', value: r => fmtCurrency(r.total || 0) },
    ]
    const csv = toCSV(filteredJobs, cols)
    downloadFile(csv, `ordens_${period}d_${Date.now()}.csv`, 'text/csv')
    toast?.('CSV exportado', 'ok')
  }

  const exportInvoicesCSV = () => {
    const cols = [
      { key: 'number', label: 'Nº Fatura' },
      { key: 'client', label: 'Cliente', value: r => data.clients.find(c => c.id === r.clientId)?.name || '—' },
      { key: 'status', label: 'Estado' },
      { key: 'issuedAt', label: 'Data emissão', value: r => fmtDate(r.issuedAt) },
      { key: 'total', label: 'Total', value: r => fmtCurrency(r.total || 0) },
    ]
    const csv = toCSV(filteredInvoices, cols)
    downloadFile(csv, `faturas_${period}d_${Date.now()}.csv`, 'text/csv')
    toast?.('CSV exportado', 'ok')
  }

  const previewFinancial = () => {
    const rows = filteredInvoices.map(inv => {
      const client = data.clients.find(c => c.id === inv.clientId)
      return `<tr>
        <td>${inv.number || inv.id}</td>
        <td>${client?.name || '—'}</td>
        <td>${fmtDate(inv.issuedAt)}</td>
        <td>${inv.status}</td>
        <td style="text-align: right;">${fmtCurrency(inv.total || 0)}</td>
      </tr>`
    }).join('')
    const html = `
      <h1>Relatório Financeiro</h1>
      <div class="sub">Período: últimos ${days} dias · Gerado em ${fmtDate(Date.now())}</div>
      <div class="meta">
        <div><label>Receita confirmada</label><strong>${fmtCurrency(kpis.revenue)}</strong></div>
        <div><label>Pendente</label><strong>${fmtCurrency(kpis.pending)}</strong></div>
        <div><label>Ticket médio</label><strong>${fmtCurrency(kpis.ticketMedio)}</strong></div>
        <div><label>Total faturas</label><strong>${kpis.total}</strong></div>
      </div>
      <table>
        <thead><tr><th>Nº</th><th>Cliente</th><th>Data</th><th>Estado</th><th style="text-align: right;">Total</th></tr></thead>
        <tbody>${rows || '<tr><td colspan="5" style="text-align:center;color:#94a3b8;">Sem dados no período</td></tr>'}</tbody>
        <tfoot>
          <tr><td colspan="4" style="text-align: right;">Total:</td><td style="text-align: right;">${fmtCurrency(filteredInvoices.reduce((s, i) => s + (i.total || 0), 0))}</td></tr>
        </tfoot>
      </table>
      <div class="footer">
        <span>Oficina Manager · Garage HQ</span>
        <span>Página 1</span>
      </div>
    `
    printSection('Relatório Financeiro', html)
  }

  const previewOperational = () => {
    const rows = filteredJobs.map(j => {
      const client = data.clients.find(c => c.id === j.clientId)
      const vehicle = data.vehicles.find(v => v.id === j.vehicleId)
      return `<tr>
        <td>${j.id}</td>
        <td>${j.title || '—'}</td>
        <td>${client?.name || '—'}</td>
        <td>${vehicle ? `${vehicle.plate}<br><small style="color:#64748b">${vehicle.model}</small>` : '—'}</td>
        <td>${j.status}</td>
        <td>${fmtDate(j.createdAt)}</td>
      </tr>`
    }).join('')
    const html = `
      <h1>Relatório Operacional</h1>
      <div class="sub">Período: últimos ${days} dias · ${filteredJobs.length} ordens</div>
      <div class="meta">
        <div><label>Concluídas</label><strong>${kpis.jobsConcluidos}</strong></div>
        <div><label>Canceladas</label><strong>${kpis.jobsCancelados}</strong></div>
        <div><label>Em curso</label><strong>${filteredJobs.length - kpis.jobsConcluidos - kpis.jobsCancelados}</strong></div>
      </div>
      <table>
        <thead><tr><th>ID</th><th>Título</th><th>Cliente</th><th>Viatura</th><th>Estado</th><th>Data</th></tr></thead>
        <tbody>${rows || '<tr><td colspan="6" style="text-align:center;color:#94a3b8;">Sem dados no período</td></tr>'}</tbody>
      </table>
      <div class="footer">
        <span>Oficina Manager · Garage HQ</span>
        <span>Página 1</span>
      </div>
    `
    printSection('Relatório Operacional', html)
  }

  const previewStock = () => {
    const rows = stockCritical.map(p => `
      <tr>
        <td>${p.sku || '—'}</td>
        <td>${p.name}</td>
        <td style="text-align: right; color: #dc2626; font-weight: 700;">${p.qty}</td>
        <td style="text-align: right;">${p.min}</td>
        <td style="text-align: right;">${fmtCurrency(p.price * p.qty)}</td>
      </tr>
    `).join('')
    const html = `
      <h1>Relatório de Stock Crítico</h1>
      <div class="sub">Itens abaixo do stock mínimo · ${fmtDate(Date.now())}</div>
      <table>
        <thead><tr><th>SKU</th><th>Produto</th><th style="text-align: right;">Atual</th><th style="text-align: right;">Mínimo</th><th style="text-align: right;">Valor</th></tr></thead>
        <tbody>${rows || '<tr><td colspan="5" style="text-align:center;color:#94a3b8;">Sem itens críticos</td></tr>'}</tbody>
      </table>
      <div class="footer">
        <span>Oficina Manager · Garage HQ</span>
        <span>${stockCritical.length} itens</span>
      </div>
    `
    printSection('Relatório de Stock', html)
  }

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1 className="page-title">Relatórios</h1>
          <p className="page-sub">Análise financeira, operacional e de stock</p>
        </div>
        <div className="page-actions">
          <select className="select" value={period} onChange={e => setPeriod(e.target.value)}>
            <option value="7">Últimos 7 dias</option>
            <option value="30">Últimos 30 dias</option>
            <option value="90">Últimos 90 dias</option>
            <option value="365">Último ano</option>
          </select>
          <select className="select" value={status} onChange={e => setStatus(e.target.value)}>
            <option value="all">Todos os estados</option>
            <option value="em_curso">Em curso</option>
            <option value="aguarda_pecas">Aguarda peças</option>
            <option value="concluido">Concluído</option>
            <option value="cancelado">Cancelado</option>
          </select>
        </div>
      </div>

      {/* KPIs */}
      <div className="kpi-grid">
        <div className="kpi">
          <div className="kpi-label">Receita confirmada</div>
          <div className="kpi-value">{fmtCurrency(kpis.revenue)}</div>
          <div className="kpi-trend up">↑ {kpis.total} faturas</div>
        </div>
        <div className="kpi">
          <div className="kpi-label">Pendente</div>
          <div className="kpi-value">{fmtCurrency(kpis.pending)}</div>
          <div className="kpi-trend">A receber</div>
        </div>
        <div className="kpi">
          <div className="kpi-label">Ticket médio</div>
          <div className="kpi-value">{fmtCurrency(kpis.ticketMedio)}</div>
          <div className="kpi-trend">Por fatura</div>
        </div>
        <div className="kpi">
          <div className="kpi-label">Ordens concluídas</div>
          <div className="kpi-value">{kpis.jobsConcluidos}</div>
          <div className="kpi-trend">de {filteredJobs.length} totais</div>
        </div>
      </div>

      {/* Revenue chart */}
      <div className="card">
        <div className="card-head">
          <h2>Receita mensal</h2>
          <span className="badge">Últimos 6 meses</span>
        </div>
        <div className="bar-chart">
          {monthlyRevenue.map((m, i) => {
            const max = Math.max(...monthlyRevenue.map(x => x.revenue), 1)
            const h = (m.revenue / max) * 100
            return (
              <div key={i} className="bar-col">
                <div className="bar-wrap" title={`${m.label}: ${fmtCurrency(m.revenue)}`}>
                  <div className="bar-fill" style={{ height: `${h}%` }}>
                    {m.revenue > 0 && <span className="bar-value">{fmtCurrency(m.revenue).replace('€', '').trim()}</span>}
                  </div>
                </div>
                <div className="bar-label">{m.label}</div>
                <div className="bar-sub">{m.count} f.</div>
              </div>
            )
          })}
        </div>
      </div>

      <div className="grid-2">
        {/* Top clients */}
        <div className="card">
          <div className="card-head">
            <h2>Top 10 clientes</h2>
            <span className="badge">{topClients.length}</span>
          </div>
          {topClients.length === 0 ? (
            <div className="empty">Sem dados no período</div>
          ) : (
            <table className="t">
              <thead>
                <tr><th>#</th><th>Cliente</th><th style={{ textAlign: 'right' }}>Receita</th></tr>
              </thead>
              <tbody>
                {topClients.map((c, i) => (
                  <tr key={c.client.id}>
                    <td><span className="rank">{i + 1}</span></td>
                    <td>{c.client.name}</td>
                    <td style={{ textAlign: 'right', fontWeight: 600 }}>{fmtCurrency(c.total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Top services */}
        <div className="card">
          <div className="card-head">
            <h2>Top serviços</h2>
            <span className="badge">{topServices.length}</span>
          </div>
          {topServices.length === 0 ? (
            <div className="empty">Sem dados no período</div>
          ) : (
            <table className="t">
              <thead>
                <tr><th>#</th><th>Serviço</th><th style={{ textAlign: 'right' }}>Volume</th></tr>
              </thead>
              <tbody>
                {topServices.map((s, i) => (
                  <tr key={s.name}>
                    <td><span className="rank">{i + 1}</span></td>
                    <td>{s.name}</td>
                    <td style={{ textAlign: 'right', fontWeight: 600 }}>{fmtCurrency(s.total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Stock critical */}
      {stockCritical.length > 0 && (
        <div className="card">
          <div className="card-head">
            <h2>Stock crítico</h2>
            <span className="badge danger">{stockCritical.length} itens</span>
          </div>
          <div className="stock-alert-grid">
            {stockCritical.map(p => (
              <div key={p.id} className="stock-alert">
                <div>
                  <div className="stock-alert-name">{p.name}</div>
                  <div className="stock-alert-sku">SKU: {p.sku || '—'}</div>
                </div>
                <div className="stock-alert-qty">
                  <div className="qty-now">{p.qty}</div>
                  <div className="qty-min">mín. {p.min}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Export actions */}
      <div className="card">
        <div className="card-head">
          <h2>Exportar relatórios</h2>
        </div>
        <div className="export-grid">
          <div className="export-card">
            <div className="export-icon">{Ico.receipt()}</div>
            <div className="export-info">
              <div className="export-title">Relatório Financeiro</div>
              <div className="export-sub">PDF + CSV com todas as faturas do período</div>
            </div>
            <div className="export-actions">
              <button className="btn small" onClick={exportInvoicesCSV}>CSV</button>
              <button className="btn primary small" onClick={previewFinancial}>PDF</button>
            </div>
          </div>
          <div className="export-card">
            <div className="export-icon">{Ico.wrench()}</div>
            <div className="export-info">
              <div className="export-title">Relatório Operacional</div>
              <div className="export-sub">PDF + CSV com ordens de reparação</div>
            </div>
            <div className="export-actions">
              <button className="btn small" onClick={exportJobsCSV}>CSV</button>
              <button className="btn primary small" onClick={previewOperational}>PDF</button>
            </div>
          </div>
          <div className="export-card">
            <div className="export-icon">{Ico.package()}</div>
            <div className="export-info">
              <div className="export-title">Inventário Crítico</div>
              <div className="export-sub">PDF com itens abaixo do stock mínimo</div>
            </div>
            <div className="export-actions">
              <button className="btn primary small" onClick={previewStock}>PDF</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
