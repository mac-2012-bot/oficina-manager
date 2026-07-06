import { useState } from 'react'
import { store } from '../lib/store'
import { Ico } from '../components/Ico'
import { Modal } from '../components/Modal'
import { StatusTag } from '../components/Tag'
import { fmt } from '../lib/fmt'
import { printInvoice } from '../lib/print'

function jobTotal(job, data) {
  const services = (job.services || []).map(id => data.services.find(s => s.id === id)).filter(Boolean)
  const labour = services.reduce((a, s) => a + (s.price || 0), 0)
  const parts = (job.parts || []).reduce((a, p) => a + p.qty * p.price, 0)
  return labour + parts
}

const VAT_RATE = 0.23

export function Invoices({ data, toast }) {
  const [editing, setEditing] = useState(null)
  const [showForm, setShowForm] = useState(false)

  const sorted = [...data.invoices].sort((a, b) => (b.date || '').localeCompare(a.date || ''))

  const totals = {
    paid: data.invoices.filter(i => i.status === 'paga').reduce((a, i) => a + (i.total || 0), 0),
    pending: data.invoices.filter(i => i.status === 'pendente' || i.status === 'vencida').reduce((a, i) => a + (i.total || 0), 0),
    count: data.invoices.length,
  }

  const open = (job) => {
    if (!job) return
    const subtotal = jobTotal(job, data)
    const vat = subtotal * VAT_RATE
    const total = subtotal + vat
    const client = data.clients.find(c => c.id === job.clientId)
    const year = new Date().getFullYear()
    const num = data.invoices.length + 1
    setEditing({
      number: `FT ${year}/${String(num).padStart(4, '0')}`,
      jobId: job.id,
      clientId: job.clientId,
      date: new Date().toISOString().slice(0, 10),
      subtotal, vat, total,
      status: 'pendente',
      method: '',
      clientName: client?.name,
      jobCode: job.code,
    })
    setShowForm(true)
  }

  const save = () => {
    if (!editing.number || !editing.jobId) { toast('Dados incompletos'); return }
    store.add('invoices', {
      number: editing.number,
      jobId: editing.jobId,
      clientId: editing.clientId,
      date: editing.date,
      subtotal: editing.subtotal,
      vat: editing.vat,
      total: editing.total,
      status: editing.status,
      method: editing.method,
    })
    if (editing.status === 'paga') {
      store.update('jobs', editing.jobId, { status: 'concluido', closedAt: editing.date })
    }
    setShowForm(false)
    toast('Fatura emitida')
  }

  const markPaid = (id) => {
    store.update('invoices', id, { status: 'paga', method: 'MB WAY' })
    const inv = data.invoices.find(i => i.id === id)
    if (inv?.jobId) store.update('jobs', inv.jobId, { status: 'concluido', closedAt: new Date().toISOString().slice(0, 10) })
    toast('Fatura marcada como paga')
  }

  const del = (id) => {
    if (!confirm('Eliminar fatura?')) return
    store.remove('invoices', id)
    toast('Fatura removida')
  }

  // Orders that can be invoiced (concluido or em_progresso) and not yet invoiced
  const invoicableJobs = data.jobs.filter(j => {
    const hasInvoice = data.invoices.some(i => i.jobId === j.id)
    return !hasInvoice && (j.status === 'concluido' || j.status === 'em_progresso' || j.status === 'aguarda_pecas' || j.status === 'orcamento')
  })

  return (
    <>
      <div className="page-head">
        <div>
          <div className="page-eyebrow">Gestão</div>
          <h1 className="page-title">Faturação</h1>
          <p className="page-sub">Emite faturas a partir de ordens concluídas e controla quem te pagou e quem ainda deve.</p>
        </div>
        <div className="page-actions">
          {invoicableJobs.length > 0 && (
            <select onChange={e => { if (e.target.value) { open(data.jobs.find(j => j.id === e.target.value)); e.target.value = '' } }} value="" style={{ width: 240 }}>
              <option value="">+ Emitir fatura de uma ordem…</option>
              {invoicableJobs.map(j => {
                const c = data.clients.find(x => x.id === j.clientId)
                return <option key={j.id} value={j.id}>{j.code} · {c?.name} · {fmt.money(jobTotal(j, data))}</option>
              })}
            </select>
          )}
        </div>
      </div>

      <div className="kpi-grid">
        <div className="kpi accent">
          <div className="kpi-label">Recebido</div>
          <div className="kpi-value">{fmt.money(totals.paid)}</div>
          <div className="kpi-delta up"><Ico.arrowUp /> faturas pagas</div>
        </div>
        <div className="kpi warn">
          <div className="kpi-label">A receber</div>
          <div className="kpi-value">{fmt.money(totals.pending)}</div>
          <div className="kpi-delta down"><Ico.arrowDown /> pendente</div>
        </div>
        <div className="kpi">
          <div className="kpi-label">Total faturado</div>
          <div className="kpi-value">{fmt.money(totals.paid + totals.pending)}</div>
          <div className="kpi-delta">{totals.count} faturas</div>
        </div>
        <div className="kpi">
          <div className="kpi-label">IVA (23%)</div>
          <div className="kpi-value">{fmt.money(totals.paid * VAT_RATE)}</div>
          <div className="kpi-delta">pago ao estado</div>
        </div>
      </div>

      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        {sorted.length === 0 ? (
          <div className="empty">
            <div className="empty-icon"><Ico.receipt /></div>
            <div className="empty-title">Sem faturas</div>
            <div className="empty-sub">Aguarda pela conclusão de uma ordem para emitir a primeira fatura.</div>
          </div>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Número</th>
                <th>Cliente</th>
                <th>Ordem</th>
                <th>Data</th>
                <th>Subtotal</th>
                <th>IVA</th>
                <th>Total</th>
                <th>Estado</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {sorted.map(inv => {
                const c = data.clients.find(x => x.id === inv.clientId)
                const j = data.jobs.find(x => x.id === inv.jobId)
                return (
                  <tr key={inv.id}>
                    <td className="num" style={{ fontWeight: 600 }}>{inv.number}</td>
                    <td>{c?.name || '—'}</td>
                    <td className="num" style={{ color: 'var(--txt-faint)' }}>{j?.code || '—'}</td>
                    <td className="num">{fmt.date(inv.date)}</td>
                    <td className="num">{fmt.money(inv.subtotal)}</td>
                    <td className="num" style={{ color: 'var(--txt-faint)' }}>{fmt.money(inv.vat)}</td>
                    <td className="num" style={{ color: 'var(--c-acid)', fontWeight: 600 }}>{fmt.money(inv.total)}</td>
                    <td><StatusTag status={inv.status} /></td>
                    <td style={{ textAlign: 'right' }}>
                      <button className="btn btn-ghost btn-sm" onClick={() => printInvoice(inv, data, data.garage)} title="Imprimir"><Ico.fileText /></button>
                      {inv.status !== 'paga' && <button className="btn btn-sm" onClick={() => markPaid(inv.id)}><Ico.check /> Marcar paga</button>}
                      <button className="btn btn-ghost btn-sm btn-danger" onClick={() => del(inv.id)}><Ico.trash /></button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        )}
      </div>

      <Modal
        open={showForm}
        onClose={() => setShowForm(false)}
        title="Emitir fatura"
        footer={<>
          <button className="btn" onClick={() => setShowForm(false)}>Cancelar</button>
          <button className="btn btn-primary" onClick={save}><Ico.check /> Emitir</button>
        </>}
      >
        {editing && (
          <div>
            <div className="grid-2" style={{ marginBottom: 16 }}>
              <DetailRow label="Número" value={editing.number} />
              <DetailRow label="Ordem" value={editing.jobCode} />
              <DetailRow label="Cliente" value={editing.clientName} />
              <DetailRow label="Data" value={fmt.date(editing.date)} />
            </div>
            <div style={{ padding: 16, background: 'var(--bg-elevated)', border: '1px solid var(--border-soft)', borderRadius: 6 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0' }}><span style={{ color: 'var(--txt-muted)' }}>Subtotal</span><span className="num">{fmt.money(editing.subtotal)}</span></div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0' }}><span style={{ color: 'var(--txt-muted)' }}>IVA (23%)</span><span className="num">{fmt.money(editing.vat)}</span></div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0 0', borderTop: '1px solid var(--border-soft)', marginTop: 8, fontWeight: 700 }}>
                <span>Total</span>
                <span className="num" style={{ fontFamily: 'var(--font-display)', fontSize: 22, color: 'var(--c-acid)' }}>{fmt.money(editing.total)}</span>
              </div>
            </div>
            <div className="form-grid" style={{ marginTop: 16 }}>
              <div className="form-row">
                <label>Estado</label>
                <select value={editing.status} onChange={e => setEditing({ ...editing, status: e.target.value })}>
                  <option value="pendente">Pendente</option>
                  <option value="paga">Paga</option>
                  <option value="vencida">Vencida</option>
                </select>
              </div>
              <div className="form-row">
                <label>Método de pagamento</label>
                <input value={editing.method} onChange={e => setEditing({ ...editing, method: e.target.value })} placeholder="MB WAY, Multibanco, numerário…" />
              </div>
            </div>
          </div>
        )}
      </Modal>
    </>
  )
}

function DetailRow({ label, value }) {
  return (
    <div>
      <label>{label}</label>
      <div style={{ fontSize: 13, fontWeight: 500 }}>{value || '—'}</div>
    </div>
  )
}
