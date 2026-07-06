import { useState } from 'react'
import { store } from '../lib/store'
import { Ico } from '../components/Ico'
import { Modal } from '../components/Modal'
import { fmt } from '../lib/fmt'

const EMPTY = { name: '', category: 'Manutenção', durationMin: 60, price: 0 }

const CATS = ['Manutenção', 'Diagnóstico', 'Travões', 'Suspensão', 'Motor', 'Eletricidade', 'AC', 'Pneus', 'Carroçaria', 'Outro']

export function Services({ data, toast }) {
  const [editing, setEditing] = useState(null)
  const [showForm, setShowForm] = useState(false)
  const [search, setSearch] = useState('')

  const filtered = data.services.filter(s => {
    if (!search) return true
    return `${s.name} ${s.category}`.toLowerCase().includes(search.toLowerCase())
  })

  const byCategory = filtered.reduce((acc, s) => {
    (acc[s.category] = acc[s.category] || []).push(s)
    return acc
  }, {})

  const open = (s) => { setEditing(s || EMPTY); setShowForm(true) }

  const save = () => {
    if (!editing.name) { toast('Nome obrigatório'); return }
    const payload = { ...editing, durationMin: Number(editing.durationMin) || 0, price: Number(editing.price) || 0 }
    if (editing.id) { store.update('services', editing.id, payload); toast('Serviço atualizado') }
    else { store.add('services', payload); toast('Serviço criado') }
    setShowForm(false)
  }

  const del = (id) => {
    if (!confirm('Eliminar serviço?')) return
    store.remove('services', id)
    toast('Serviço removido')
  }

  return (
    <>
      <div className="page-head">
        <div>
          <div className="page-eyebrow">Cadastros</div>
          <h1 className="page-title">Serviços</h1>
          <p className="page-sub">Catálogo de serviços que a oficina oferece. Mantém preços e durações atualizados.</p>
        </div>
        <div className="page-actions">
          <div className="search">
            <span className="search-ico"><Ico.search /></span>
            <input placeholder="Procurar serviço…" value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <button className="btn btn-primary" onClick={() => open()}><Ico.plus /> Novo serviço</button>
        </div>
      </div>

      <div className="grid-2">
        {Object.entries(byCategory).length === 0 ? (
          <div className="card" style={{ gridColumn: '1 / -1' }}>
            <div className="empty">
              <div className="empty-icon"><Ico.wrench /></div>
              <div className="empty-title">Sem serviços</div>
              <div className="empty-sub">Cria o teu catálogo de serviços.</div>
            </div>
          </div>
        ) : Object.entries(byCategory).map(([cat, items]) => (
          <div key={cat} className="card">
            <div className="card-head">
              <div>
                <div className="card-sub">{items.length} {items.length === 1 ? 'serviço' : 'serviços'}</div>
                <div className="card-title">{cat}</div>
              </div>
            </div>
            <table className="table">
              <tbody>
                {items.map(s => (
                  <tr key={s.id}>
                    <td>
                      <div style={{ fontWeight: 600 }}>{s.name}</div>
                      <div style={{ fontSize: 11, color: 'var(--txt-faint)', fontFamily: 'var(--font-mono)' }}>{s.durationMin} min</div>
                    </td>
                    <td className="num" style={{ color: 'var(--c-acid)', fontWeight: 600 }}>{fmt.money(s.price)}</td>
                    <td style={{ textAlign: 'right' }}>
                      <button className="btn btn-ghost btn-sm" onClick={() => open(s)}><Ico.edit /></button>
                      <button className="btn btn-ghost btn-sm btn-danger" onClick={() => del(s.id)}><Ico.trash /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ))}
      </div>

      <Modal
        open={showForm}
        onClose={() => setShowForm(false)}
        title={editing?.id ? 'Editar serviço' : 'Novo serviço'}
        footer={<>
          <button className="btn" onClick={() => setShowForm(false)}>Cancelar</button>
          <button className="btn btn-primary" onClick={save}><Ico.check /> Guardar</button>
        </>}
      >
        {editing && (
          <div className="form-grid">
            <div className="form-row span-2">
              <label>Nome do serviço *</label>
              <input value={editing.name} onChange={e => setEditing({ ...editing, name: e.target.value })} placeholder="Ex.: Mudança de óleo" />
            </div>
            <div className="form-row">
              <label>Categoria</label>
              <select value={editing.category} onChange={e => setEditing({ ...editing, category: e.target.value })}>
                {CATS.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div className="form-row">
              <label>Duração (minutos)</label>
              <input type="number" value={editing.durationMin} onChange={e => setEditing({ ...editing, durationMin: e.target.value })} />
            </div>
            <div className="form-row span-2">
              <label>Preço (€)</label>
              <input type="number" step="0.01" value={editing.price} onChange={e => setEditing({ ...editing, price: e.target.value })} />
            </div>
          </div>
        )}
      </Modal>
    </>
  )
}
