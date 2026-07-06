import { useState } from 'react'
import { store } from '../lib/store'
import { Ico } from '../components/Ico'
import { Modal } from '../components/Modal'
import { StatusTag } from '../components/Tag'
import { fmt } from '../lib/fmt'

const STATUSES = ['agendado', 'confirmado', 'realizado', 'cancelado']

const EMPTY = {
  vehicleId: '',
  clientId: '',
  date: new Date().toISOString().slice(0, 10),
  time: '10:00',
  service: '',
  notes: '',
  status: 'agendado',
}

export function Appointments({ data, toast }) {
  const [editing, setEditing] = useState(null)
  const [showForm, setShowForm] = useState(false)
  const [filter, setFilter] = useState('all')

  const filtered = data.appointments
    .filter(a => filter === 'all' || a.status === filter)
    .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time))

  const today = new Date().toISOString().slice(0, 10)
  const todayCount = data.appointments.filter(a => a.date === today).length
  const upcoming = data.appointments.filter(a => a.date >= today && a.status !== 'realizado' && a.status !== 'cancelado').length

  // Group by date
  const byDate = filtered.reduce((acc, a) => {
    (acc[a.date] = acc[a.date] || []).push(a)
    return acc
  }, {})

  const open = (a) => {
    setEditing(a || { ...EMPTY, vehicleId: data.vehicles[0]?.id || '', clientId: data.clients[0]?.id || '' })
    setShowForm(true)
  }
  const save = () => {
    if (!editing.vehicleId || !editing.clientId || !editing.date) { toast('Preenche cliente, viatura e data'); return }
    if (editing.id) {
      store.update('appointments', editing.id, editing)
      toast('Marcação atualizada')
    } else {
      store.add('appointments', editing)
      toast('Marcação criada')
    }
    setShowForm(false)
  }

  const del = (id) => {
    if (!confirm('Eliminar marcação?')) return
    store.remove('appointments', id)
    toast('Marcação removida')
  }

  const createJobFromAppointment = (a) => {
    if (!a.vehicleId || !a.clientId) { toast('Marcação sem cliente/viatura'); return }
    const job = store.createJob({
      code: store.nextJobCode(),
      vehicleId: a.vehicleId,
      clientId: a.clientId,
      status: 'orcamento',
      services: [],
      parts: [],
      notes: `Vindo da marcação de ${a.date} ${a.time} — ${a.service}${a.notes ? ' (' + a.notes + ')' : ''}`,
      openedAt: new Date().toISOString().slice(0, 10),
      closedAt: '',
      labour: 0,
      mechanicId: '',
    })
    store.update('appointments', a.id, { status: 'confirmado' })
    setShowForm(false)
    toast(`Ordem ${job.code} criada a partir da marcação`)
  }

  return (
    <>
      <div className="page-head">
        <div>
          <div className="page-eyebrow">Operação</div>
          <h1 className="page-title">Agenda</h1>
          <p className="page-sub">O que vai entrar na oficina, e quando. Confirma, remarca, cancela — tudo num lugar.</p>
        </div>
        <div className="page-actions">
          <button className="btn btn-primary" onClick={() => open()}><Ico.plus /> Nova marcação</button>
        </div>
      </div>

      <div className="kpi-grid">
        <div className="kpi accent">
          <div className="kpi-label">Hoje</div>
          <div className="kpi-value">{todayCount}</div>
          <div className="kpi-delta">marcações</div>
        </div>
        <div className="kpi">
          <div className="kpi-label">Próximas</div>
          <div className="kpi-value">{upcoming}</div>
          <div className="kpi-delta">por realizar</div>
        </div>
        <div className="kpi">
          <div className="kpi-label">Total em agenda</div>
          <div className="kpi-value">{data.appointments.length}</div>
          <div className="kpi-delta">inclui histórico</div>
        </div>
        <div className="kpi">
          <div className="kpi-label">Capacidade</div>
          <div className="kpi-value">{data.staff.filter(s => s.role.toLowerCase().includes('mecânico') || s.role.toLowerCase().includes('mecanico')).length}</div>
          <div className="kpi-delta">mecânicos ativos</div>
        </div>
      </div>

      <div style={{ display: 'flex', gap: 6, marginBottom: 16, flexWrap: 'wrap' }}>
        <FilterChip active={filter === 'all'} onClick={() => setFilter('all')}>Tudo</FilterChip>
        <FilterChip active={filter === 'agendado'} onClick={() => setFilter('agendado')}>Agendado</FilterChip>
        <FilterChip active={filter === 'confirmado'} onClick={() => setFilter('confirmado')}>Confirmado</FilterChip>
        <FilterChip active={filter === 'realizado'} onClick={() => setFilter('realizado')}>Realizado</FilterChip>
        <FilterChip active={filter === 'cancelado'} onClick={() => setFilter('cancelado')}>Cancelado</FilterChip>
      </div>

      {Object.keys(byDate).length === 0 ? (
        <div className="card">
          <div className="empty">
            <div className="empty-icon"><Ico.calendar /></div>
            <div className="empty-title">Agenda vazia</div>
            <div className="empty-sub">Cria a primeira marcação.</div>
          </div>
        </div>
      ) : (
        Object.entries(byDate).map(([date, items]) => (
          <div key={date} className="card" style={{ marginBottom: 12 }}>
            <div className="card-head">
              <div>
                <div className="card-sub">{fmt.date(date)}</div>
                <div className="card-title">{items.length} {items.length === 1 ? 'marcação' : 'marcações'}</div>
              </div>
            </div>
            <table className="table">
              <thead>
                <tr>
                  <th>Hora</th>
                  <th>Cliente</th>
                  <th>Viatura</th>
                  <th>Serviço</th>
                  <th>Estado</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {items.sort((a, b) => a.time.localeCompare(b.time)).map(a => {
                  const c = data.clients.find(x => x.id === a.clientId)
                  const v = data.vehicles.find(x => x.id === a.vehicleId)
                  return (
                    <tr key={a.id}>
                      <td className="num" style={{ color: 'var(--c-acid)', fontWeight: 600 }}>{a.time}</td>
                      <td>{c?.name || '—'}</td>
                      <td>{v ? `${v.brand} ${v.model} · ${v.plate}` : '—'}</td>
                      <td style={{ color: 'var(--txt-muted)' }}>{a.service}{a.notes && <div style={{ fontSize: 11, color: 'var(--txt-faint)' }}>{a.notes}</div>}</td>
                      <td><StatusTag status={a.status} /></td>
                      <td style={{ textAlign: 'right' }}>
                        {(a.status === 'confirmado' || a.status === 'agendado') && (
                          <button className="btn btn-sm" onClick={() => createJobFromAppointment(a)} title="Criar ordem de reparação">
                            <Ico.wrench /> Abrir ordem
                          </button>
                        )}
                        <button className="btn btn-ghost btn-sm" onClick={() => open(a)}><Ico.edit /></button>
                        <button className="btn btn-ghost btn-sm btn-danger" onClick={() => del(a.id)}><Ico.trash /></button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        ))
      )}

      <Modal
        open={showForm}
        onClose={() => setShowForm(false)}
        title={editing?.id ? 'Editar marcação' : 'Nova marcação'}
        footer={<>
          <button className="btn" onClick={() => setShowForm(false)}>Cancelar</button>
          <button className="btn btn-primary" onClick={save}><Ico.check /> Guardar</button>
        </>}
      >
        {editing && (
          <div className="form-grid">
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
              <label>Data</label>
              <input type="date" value={editing.date} onChange={e => setEditing({ ...editing, date: e.target.value })} />
            </div>
            <div className="form-row">
              <label>Hora</label>
              <input type="time" value={editing.time} onChange={e => setEditing({ ...editing, time: e.target.value })} />
            </div>
            <div className="form-row span-2">
              <label>Serviço previsto</label>
              <input value={editing.service} onChange={e => setEditing({ ...editing, service: e.target.value })} placeholder="Ex.: Revisão periódica" />
            </div>
            <div className="form-row">
              <label>Estado</label>
              <select value={editing.status} onChange={e => setEditing({ ...editing, status: e.target.value })}>
                {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div className="form-row">
              <label>Duração (min)</label>
              <input type="number" placeholder="60" />
            </div>
            <div className="form-row span-2">
              <label>Notas</label>
              <textarea rows="2" value={editing.notes} onChange={e => setEditing({ ...editing, notes: e.target.value })} />
            </div>
          </div>
        )}
      </Modal>
    </>
  )
}

function FilterChip({ active, onClick, children }) {
  return (
    <button onClick={onClick} className="btn btn-sm" style={{
      background: active ? 'var(--c-acid)' : 'var(--bg-panel)',
      color: active ? 'var(--c-iron)' : 'var(--txt-muted)',
      borderColor: active ? 'var(--c-acid)' : 'var(--border-soft)',
      fontFamily: 'var(--font-mono)',
      fontSize: 11,
      textTransform: 'uppercase',
      letterSpacing: '0.08em',
    }}>{children}</button>
  )
}
