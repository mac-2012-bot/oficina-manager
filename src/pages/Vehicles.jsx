import { useState } from 'react'
import { store } from '../lib/store'
import { Ico } from '../components/Ico'
import { Modal } from '../components/Modal'
import { StatusTag } from '../components/Tag'
import { fmt } from '../lib/fmt'

const EMPTY = { plate: '', brand: '', model: '', year: '', km: '', fuel: 'Gasolina', ownerId: '', color: '' }
const FUELS = ['Gasolina', 'Diesel', 'Híbrido', 'Elétrico', 'GPL']

function jobTotal(job, data) {
  const services = (job.services || []).map(id => data.services.find(s => s.id === id)).filter(Boolean)
  const labour = services.reduce((a, s) => a + (s.price || 0), 0)
  const parts = (job.parts || []).reduce((a, p) => a + p.qty * p.price, 0)
  return labour + parts
}

export function Vehicles({ data, toast }) {
  const [search, setSearch] = useState('')
  const [editing, setEditing] = useState(null)
  const [showForm, setShowForm] = useState(false)
  const [history, setHistory] = useState(null)

  const filtered = data.vehicles.filter(v => {
    if (!search) return true
    const owner = data.clients.find(c => c.id === v.ownerId)
    const hay = `${v.plate} ${v.brand} ${v.model} ${owner?.name || ''}`.toLowerCase()
    return hay.includes(search.toLowerCase())
  })

  const open = (v) => {
    setEditing(v || { ...EMPTY, ownerId: data.clients[0]?.id || '' })
    setShowForm(true)
  }

  const save = () => {
    if (!editing.plate || !editing.brand) { toast('Matrícula e marca obrigatórias'); return }
    const payload = { ...editing, year: Number(editing.year) || null, km: Number(editing.km) || 0 }
    if (editing.id) {
      store.update('vehicles', editing.id, payload)
      toast('Viatura atualizada')
    } else {
      store.add('vehicles', payload)
      toast('Viatura adicionada')
    }
    setShowForm(false)
  }

  const del = (id) => {
    if (!confirm('Eliminar viatura?')) return
    store.remove('vehicles', id)
    toast('Viatura removida')
  }

  return (
    <>
      <div className="page-head">
        <div>
          <div className="page-eyebrow">Cadastros</div>
          <h1 className="page-title">Viaturas</h1>
          <p className="page-sub">Cada carro que entra na oficina, com matrícula, proprietário e histórico de quilómetros.</p>
        </div>
        <div className="page-actions">
          <div className="search">
            <span className="search-ico"><Ico.search /></span>
            <input placeholder="Procurar matrícula, marca, modelo…" value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <button className="btn btn-primary" onClick={() => open()}><Ico.plus /> Nova viatura</button>
        </div>
      </div>

      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        {filtered.length === 0 ? (
          <div className="empty">
            <div className="empty-icon"><Ico.car /></div>
            <div className="empty-title">Sem viaturas</div>
            <div className="empty-sub">Adiciona a primeira viatura à base de dados.</div>
          </div>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Matrícula</th>
                <th>Veículo</th>
                <th>Proprietário</th>
                <th>Ano</th>
                <th>Quilómetros</th>
                <th>Combustível</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(v => {
                const owner = data.clients.find(c => c.id === v.ownerId)
                const jobCount = data.jobs.filter(j => j.vehicleId === v.id).length
                return (
                  <tr key={v.id} style={{ cursor: 'pointer' }} onClick={() => setHistory(v)}>
                    <td className="num" style={{ fontWeight: 600, color: 'var(--c-acid)' }}>{v.plate}</td>
                    <td>
                      <div style={{ fontWeight: 600 }}>{v.brand} {v.model}</div>
                      <div style={{ fontSize: 11, color: 'var(--txt-faint)' }}>{v.color || '—'}</div>
                    </td>
                    <td>{owner?.name || '—'}</td>
                    <td className="num">{v.year || '—'}</td>
                    <td className="num">{v.km ? fmt.money(v.km, 'km').replace('€', '').trim() + ' km' : '—'}</td>
                    <td><span className="tag">{v.fuel}</span></td>
                    <td className="num" style={{ fontSize: 11, color: 'var(--txt-faint)' }}>{jobCount} {jobCount === 1 ? 'ordem' : 'ordens'}</td>
                    <td style={{ textAlign: 'right' }} onClick={e => e.stopPropagation()}>
                      <button className="btn btn-ghost btn-sm" onClick={() => open(v)}><Ico.edit /></button>
                      <button className="btn btn-ghost btn-sm btn-danger" onClick={() => del(v.id)}><Ico.trash /></button>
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
        title={editing?.id ? 'Editar viatura' : 'Nova viatura'}
        footer={<>
          <button className="btn" onClick={() => setShowForm(false)}>Cancelar</button>
          <button className="btn btn-primary" onClick={save}><Ico.check /> Guardar</button>
        </>}
      >
        {editing && (
          <div className="form-grid">
            <div className="form-row">
              <label>Matrícula *</label>
              <input value={editing.plate} onChange={e => setEditing({ ...editing, plate: e.target.value.toUpperCase() })} placeholder="AA-00-BB" />
            </div>
            <div className="form-row">
              <label>Proprietário</label>
              <select value={editing.ownerId} onChange={e => setEditing({ ...editing, ownerId: e.target.value })}>
                <option value="">— sem proprietário —</option>
                {data.clients.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div className="form-row">
              <label>Marca *</label>
              <input value={editing.brand} onChange={e => setEditing({ ...editing, brand: e.target.value })} placeholder="Renault" />
            </div>
            <div className="form-row">
              <label>Modelo</label>
              <input value={editing.model} onChange={e => setEditing({ ...editing, model: e.target.value })} placeholder="Clio" />
            </div>
            <div className="form-row">
              <label>Ano</label>
              <input type="number" value={editing.year || ''} onChange={e => setEditing({ ...editing, year: e.target.value })} placeholder="2020" />
            </div>
            <div className="form-row">
              <label>Quilómetros</label>
              <input type="number" value={editing.km || ''} onChange={e => setEditing({ ...editing, km: e.target.value })} placeholder="80000" />
            </div>
            <div className="form-row">
              <label>Combustível</label>
              <select value={editing.fuel} onChange={e => setEditing({ ...editing, fuel: e.target.value })}>
                {FUELS.map(f => <option key={f} value={f}>{f}</option>)}
              </select>
            </div>
            <div className="form-row">
              <label>Cor</label>
              <input value={editing.color} onChange={e => setEditing({ ...editing, color: e.target.value })} placeholder="Branco" />
            </div>
          </div>
        )}
      </Modal>
    </>
  )
}
