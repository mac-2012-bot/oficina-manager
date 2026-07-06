import { useState } from 'react'
import { store } from '../lib/store'
import { Ico } from '../components/Ico'
import { Modal } from '../components/Modal'
import { StatusTag } from '../components/Tag'
import { fmt } from '../lib/fmt'

const STATUSES = ['orcamento', 'diagnostico', 'aguarda_pecas', 'em_progresso', 'concluido', 'cancelado']

const EMPTY = {
  code: '',
  vehicleId: '',
  clientId: '',
  status: 'orcamento',
  services: [],
  parts: [],
  notes: '',
  openedAt: new Date().toISOString().slice(0, 10),
  closedAt: '',
  labour: 0,
  mechanicId: '',
}

function jobTotal(job, data) {
  const services = (job.services || []).map(id => data.services.find(s => s.id === id)).filter(Boolean)
  const labour = services.reduce((a, s) => a + (s.price || 0), 0)
  const parts = (job.parts || []).reduce((a, p) => a + p.qty * p.price, 0)
  return labour + parts
}

export function Jobs({ data, toast }) {
  const [filter, setFilter] = useState('all')
  const [search, setSearch] = useState('')
  const [editing, setEditing] = useState(null)
  const [showForm, setShowForm] = useState(false)
  const [viewing, setViewing] = useState(null)

  const filtered = data.jobs.filter(j => {
    if (filter !== 'all' && j.status !== filter) return false
    if (!search) return true
    const c = data.clients.find(x => x.id === j.clientId)?.name || ''
    const v = data.vehicles.find(x => x.id === j.vehicleId)
    const veh = v ? `${v.plate} ${v.brand} ${v.model}` : ''
    return `${j.code} ${c} ${veh}`.toLowerCase().includes(search.toLowerCase())
  })

  const open = (job) => {
    setEditing(job || { ...EMPTY, code: store.nextJobCode(), vehicleId: data.vehicles[0]?.id || '', clientId: data.clients[0]?.id || '' })
    setShowForm(true)
  }

  const save = () => {
    if (!editing.vehicleId || !editing.clientId) { toast('Cliente e viatura obrigatórios'); return }
    const payload = {
      ...editing,
      closedAt: editing.status === 'concluido' ? (editing.closedAt || new Date().toISOString().slice(0,10)) : ''
    }
    if (editing.id) {
      store.updateJob(editing.id, payload)
      toast('Ordem atualizada · stock ajustado')
    } else {
      store.createJob(payload)
      toast('Ordem criada · stock atualizado')
    }
    setShowForm(false)
  }

  const del = (id) => {
    if (!confirm('Eliminar ordem de reparação? O stock será devolvido.')) return
    store.deleteJob(id)
    toast('Ordem removida · stock devolvido')
  }

  const toggleService = (svcId) => {
    setEditing(e => {
      const has = e.services.includes(svcId)
      return { ...e, services: has ? e.services.filter(x => x !== svcId) : [...e.services, svcId] }
    })
  }

  const addPart = () => {
    setEditing(e => ({ ...e, parts: [...(e.parts || []), { itemId: data.inventory[0]?.id || '', qty: 1, price: 0 }] }))
  }

  const updatePart = (idx, patch) => {
    setEditing(e => ({ ...e, parts: e.parts.map((p, i) => i === idx ? { ...p, ...patch } : p) }))
  }

  const removePart = (idx) => {
    setEditing(e => ({ ...e, parts: e.parts.filter((_, i) => i !== idx) }))
  }

  const setPartFromItem = (idx, itemId) => {
    const item = data.inventory.find(p => p.id === itemId)
    setEditing(e => ({
      ...e,
      parts: e.parts.map((p, i) => i === idx ? { ...p, itemId, price: item ? item.price : 0 } : p)
    }))
  }

  return (
    <>
      <div className="page-head">
        <div>
          <div className="page-eyebrow">Operação</div>
          <h1 className="page-title">Ordens de reparação</h1>
          <p className="page-sub">A coluna vertebral da oficina. Cada carro que entra passa por aqui.</p>
        </div>
        <div className="page-actions">
          <div className="search">
            <span className="search-ico"><Ico.search /></span>
            <input placeholder="Procurar código, cliente, viatura…" value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <button className="btn btn-primary" onClick={() => open()}><Ico.plus /> Nova ordem</button>
        </div>
      </div>

      <div style={{ display: 'flex', gap: 6, marginBottom: 16, flexWrap: 'wrap' }}>
        <FilterChip active={filter === 'all'} onClick={() => setFilter('all')}>Todas · {data.jobs.length}</FilterChip>
        {STATUSES.map(s => {
          const n = data.jobs.filter(j => j.status === s).length
          return <FilterChip key={s} active={filter === s} onClick={() => setFilter(s)}>{labelOf(s)} · {n}</FilterChip>
        })}
      </div>

      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        {filtered.length === 0 ? (
          <div className="empty">
            <div className="empty-icon"><Ico.wrench /></div>
            <div className="empty-title">Sem ordens</div>
            <div className="empty-sub">Cria a primeira ordem de reparação.</div>
          </div>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Código</th>
                <th>Cliente / Viatura</th>
                <th>Serviços</th>
                <th>Estado</th>
                <th>Aberta</th>
                <th>Total</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(j => {
                const c = data.clients.find(x => x.id === j.clientId)
                const v = data.vehicles.find(x => x.id === j.vehicleId)
                const total = jobTotal(j, data)
                const isWarn = j.status === 'aguarda_pecas'
                return (
                  <tr key={j.id} style={{ cursor: 'pointer' }} onClick={() => setViewing(j)}>
                    <td className="num" style={{ color: 'var(--c-acid)' }}>{j.code}</td>
                    <td>
                      <div style={{ fontWeight: 600 }}>{c?.name || '—'}</div>
                      <div style={{ fontSize: 11, color: 'var(--txt-faint)' }}>{v ? `${v.brand} ${v.model} · ${v.plate}` : '—'}</div>
                    </td>
                    <td><span className="tag">{(j.services || []).length} serviços · {(j.parts || []).length} peças</span></td>
                    <td><StatusTag status={j.status} /></td>
                    <td className="num">{fmt.date(j.openedAt)}</td>
                    <td className="num" style={{ color: isWarn ? 'var(--c-rust)' : 'var(--c-acid)', fontWeight: 600 }}>{fmt.money(total)}</td>
                    <td style={{ textAlign: 'right' }} onClick={e => e.stopPropagation()}>
                      <button className="btn btn-ghost btn-sm" onClick={() => open(j)}><Ico.edit /></button>
                      <button className="btn btn-ghost btn-sm btn-danger" onClick={() => del(j.id)}><Ico.trash /></button>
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
        title={editing?.id ? `Editar ${editing.code}` : `Nova ordem`}
        footer={<>
          <button className="btn" onClick={() => setShowForm(false)}>Cancelar</button>
          <button className="btn btn-primary" onClick={save}><Ico.check /> Guardar</button>
        </>}
      >
        {editing && (
          <>
            <div className="form-grid">
              <div className="form-row">
                <label>Código</label>
                <input value={editing.code} onChange={e => setEditing({ ...editing, code: e.target.value })} />
              </div>
              <div className="form-row">
                <label>Estado</label>
                <select value={editing.status} onChange={e => setEditing({ ...editing, status: e.target.value })}>
                  {STATUSES.map(s => <option key={s} value={s}>{labelOf(s)}</option>)}
                </select>
              </div>
              <div className="form-row">
                <label>Cliente</label>
                <select value={editing.clientId} onChange={e => setEditing({ ...editing, clientId: e.target.value })}>
                  <option value="">—</option>
                  {data.clients.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <div className="form-row">
                <label>Viatura</label>
                <select value={editing.vehicleId} onChange={e => setEditing({ ...editing, vehicleId: e.target.value })}>
                  <option value="">—</option>
                  {data.vehicles.map(v => <option key={v.id} value={v.id}>{v.plate} · {v.brand} {v.model}</option>)}
                </select>
              </div>
              <div className="form-row">
                <label>Data abertura</label>
                <input type="date" value={editing.openedAt || ''} onChange={e => setEditing({ ...editing, openedAt: e.target.value })} />
              </div>
              <div className="form-row">
                <label>Mecânico responsável</label>
                <select value={editing.mechanicId || ''} onChange={e => setEditing({ ...editing, mechanicId: e.target.value })}>
                  <option value="">— por atribuir —</option>
                  {data.staff.filter(s => s.role.toLowerCase().includes('mecânico') || s.role.toLowerCase().includes('mecanico')).map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              </div>
            </div>

            <div style={{ marginTop: 20 }}>
              <label style={{ marginBottom: 10, display: 'block' }}>Serviços a executar</label>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
                {data.services.map(s => (
                  <label key={s.id} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: 8, background: 'var(--bg-elevated)', border: `1px solid ${editing.services.includes(s.id) ? 'var(--c-acid)' : 'var(--border-soft)'}`, borderRadius: 4, cursor: 'pointer', textTransform: 'none', letterSpacing: 0, fontSize: 12, color: 'var(--txt-primary)', margin: 0 }}>
                    <input type="checkbox" checked={editing.services.includes(s.id)} onChange={() => toggleService(s.id)} style={{ width: 'auto', margin: 0 }} />
                    <span style={{ flex: 1 }}>{s.name}</span>
                    <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--c-acid)', fontSize: 11 }}>{fmt.money(s.price)}</span>
                  </label>
                ))}
              </div>
            </div>

            <div style={{ marginTop: 20 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                <label style={{ margin: 0 }}>Peças utilizadas</label>
                <button type="button" className="btn btn-sm" onClick={addPart}><Ico.plus /> Adicionar peça</button>
              </div>
              {(!editing.parts || editing.parts.length === 0) ? (
                <div style={{ fontSize: 12, color: 'var(--txt-faint)', padding: 12, textAlign: 'center', border: '1px dashed var(--border-soft)', borderRadius: 4 }}>
                  Nenhuma peça. As peças descontam automaticamente do stock.
                </div>
              ) : editing.parts.map((p, idx) => (
                <div key={idx} style={{ display: 'grid', gridTemplateColumns: '2fr 80px 100px 32px', gap: 8, marginBottom: 6 }}>
                  <select value={p.itemId} onChange={e => setPartFromItem(idx, e.target.value)}>
                    <option value="">— peça —</option>
                    {data.inventory.map(i => <option key={i.id} value={i.id}>{i.name}</option>)}
                  </select>
                  <input type="number" min="1" value={p.qty} onChange={e => updatePart(idx, { qty: Number(e.target.value) || 0 })} />
                  <input type="number" step="0.01" value={p.price} onChange={e => updatePart(idx, { price: Number(e.target.value) || 0 })} />
                  <button className="btn btn-ghost btn-sm btn-danger" onClick={() => removePart(idx)}><Ico.trash /></button>
                </div>
              ))}
            </div>

            <div className="form-row" style={{ marginTop: 20 }}>
              <label>Notas internas</label>
              <textarea rows="3" value={editing.notes} onChange={e => setEditing({ ...editing, notes: e.target.value })} placeholder="Observações, diagnóstico, acordo com o cliente…" />
            </div>

            <div style={{ padding: 14, background: 'var(--bg-elevated)', border: '1px solid var(--border-soft)', borderRadius: 4, marginTop: 12, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.12em', color: 'var(--txt-muted)' }}>Total estimado</span>
              <span style={{ fontFamily: 'var(--font-display)', fontSize: 22, color: 'var(--c-acid)' }}>{fmt.money(jobTotal(editing, data))}</span>
            </div>
          </>
        )}
      </Modal>

      <Modal
        open={!!viewing}
        onClose={() => setViewing(null)}
        title={viewing ? `Ordem ${viewing.code}` : ''}
        footer={<>
          <button className="btn" onClick={() => setViewing(null)}>Fechar</button>
          {viewing && <button className="btn btn-primary" onClick={() => { open(viewing); setViewing(null) }}><Ico.edit /> Editar</button>}
        </>}
      >
        {viewing && <JobDetails job={viewing} data={data} />}
      </Modal>
    </>
  )
}

function JobDetails({ job, data }) {
  const c = data.clients.find(x => x.id === job.clientId)
  const v = data.vehicles.find(x => x.id === job.vehicleId)
  const m = data.staff.find(x => x.id === job.mechanicId)
  const services = (job.services || []).map(id => data.services.find(s => s.id === id)).filter(Boolean)
  const parts = (job.parts || []).map(p => ({ ...p, item: data.inventory.find(i => i.id === p.itemId) }))
  const total = jobTotal(job, data)

  return (
    <div>
      <div className="grid-2" style={{ marginBottom: 16 }}>
        <DetailRow label="Cliente" value={c?.name} sub={c?.phone} />
        <DetailRow label="Viatura" value={v ? `${v.brand} ${v.model}` : '—'} sub={v?.plate} />
        <DetailRow label="Mecânico" value={m?.name || '—'} sub={m?.role} />
        <DetailRow label="Estado" value={<StatusTag status={job.status} />} />
        <DetailRow label="Data abertura" value={fmt.date(job.openedAt)} />
        <DetailRow label="Data fecho" value={job.closedAt ? fmt.date(job.closedAt) : '—'} />
      </div>

      <div style={{ marginTop: 20 }}>
        <label>Serviços</label>
        {services.length === 0 ? <div style={{ color: 'var(--txt-faint)', fontSize: 12 }}>Nenhum.</div> :
          <table className="table" style={{ marginTop: 8 }}>
            <tbody>
              {services.map(s => <tr key={s.id}><td>{s.name}</td><td style={{ textAlign: 'right' }} className="num">{fmt.money(s.price)}</td></tr>)}
            </tbody>
          </table>
        }
      </div>

      <div style={{ marginTop: 20 }}>
        <label>Peças</label>
        {parts.length === 0 ? <div style={{ color: 'var(--txt-faint)', fontSize: 12 }}>Nenhuma.</div> :
          <table className="table" style={{ marginTop: 8 }}>
            <tbody>
              {parts.map((p, i) => <tr key={i}><td>{p.item?.name || '—'}</td><td className="num">{p.qty}×</td><td className="num">{fmt.money(p.price)}</td><td style={{ textAlign: 'right' }} className="num">{fmt.money(p.qty * p.price)}</td></tr>)}
            </tbody>
          </table>
        }
      </div>

      {job.notes && (
        <div style={{ marginTop: 20, padding: 12, background: 'var(--bg-elevated)', borderLeft: '2px solid var(--c-acid)', borderRadius: 4 }}>
          <label style={{ marginBottom: 4 }}>Notas</label>
          <div style={{ fontSize: 13, color: 'var(--txt-primary)' }}>{job.notes}</div>
        </div>
      )}

      <div style={{ marginTop: 20, padding: 14, background: 'var(--bg-elevated)', border: '1px solid var(--border-soft)', borderRadius: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.12em', color: 'var(--txt-muted)' }}>Total</span>
        <span style={{ fontFamily: 'var(--font-display)', fontSize: 24, color: 'var(--c-acid)' }}>{fmt.money(total)}</span>
      </div>
    </div>
  )
}

function DetailRow({ label, value, sub }) {
  return (
    <div>
      <label>{label}</label>
      <div style={{ fontSize: 13, fontWeight: 500 }}>{value || '—'}</div>
      {sub && <div style={{ fontSize: 11, color: 'var(--txt-faint)', fontFamily: 'var(--font-mono)' }}>{sub}</div>}
    </div>
  )
}

function FilterChip({ active, onClick, children }) {
  return (
    <button
      onClick={onClick}
      className="btn btn-sm"
      style={{
        background: active ? 'var(--c-acid)' : 'var(--bg-panel)',
        color: active ? 'var(--c-iron)' : 'var(--txt-muted)',
        borderColor: active ? 'var(--c-acid)' : 'var(--border-soft)',
        fontFamily: 'var(--font-mono)',
        fontSize: 11,
        textTransform: 'uppercase',
        letterSpacing: '0.08em',
      }}
    >
      {children}
    </button>
  )
}

function labelOf(s) {
  return {
    orcamento: 'Orçamento',
    diagnostico: 'Diagnóstico',
    aguarda_pecas: 'Aguarda peças',
    em_progresso: 'Em curso',
    concluido: 'Concluído',
    cancelado: 'Cancelado',
  }[s] || s
}
