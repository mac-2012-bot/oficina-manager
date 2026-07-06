import { useState } from 'react'
import { store } from '../lib/store'
import { Ico } from '../components/Ico'
import { Modal } from '../components/Modal'

const EMPTY = { name: '', phone: '', email: '', nif: '', address: '', notes: '' }

export function Clients({ data, toast }) {
  const [search, setSearch] = useState('')
  const [editing, setEditing] = useState(null)
  const [showForm, setShowForm] = useState(false)

  const filtered = data.clients.filter(c =>
    !search ||
    c.name?.toLowerCase().includes(search.toLowerCase()) ||
    c.phone?.toLowerCase().includes(search.toLowerCase()) ||
    c.email?.toLowerCase().includes(search.toLowerCase()) ||
    c.nif?.includes(search)
  )

  const open = (client) => {
    setEditing(client || EMPTY)
    setShowForm(true)
  }

  const save = () => {
    if (!editing.name?.trim()) { toast('Nome obrigatório'); return }
    if (editing.id) {
      store.update('clients', editing.id, editing)
      toast('Cliente atualizado')
    } else {
      store.add('clients', { ...editing, createdAt: new Date().toISOString().slice(0, 10) })
      toast('Cliente criado')
    }
    setShowForm(false)
  }

  const del = (id) => {
    if (!confirm('Eliminar cliente?')) return
    store.remove('clients', id)
    toast('Cliente removido')
  }

  return (
    <>
      <div className="page-head">
        <div>
          <div className="page-eyebrow">Cadastros</div>
          <h1 className="page-title">Clientes</h1>
          <p className="page-sub">A base de tudo. Mantém os dados de contacto atualizados para um atendimento sem fricção.</p>
        </div>
        <div className="page-actions">
          <div className="search">
            <span className="search-ico"><Ico.search /></span>
            <input placeholder="Procurar por nome, NIF, telefone…" value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <button className="btn btn-primary" onClick={() => open()}><Ico.plus /> Novo cliente</button>
        </div>
      </div>

      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        {filtered.length === 0 ? (
          <div className="empty">
            <div className="empty-icon"><Ico.users /></div>
            <div className="empty-title">Nenhum cliente</div>
            <div className="empty-sub">Cria o primeiro cliente para começar.</div>
            <button className="btn btn-primary" onClick={() => open()}><Ico.plus /> Adicionar cliente</button>
          </div>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Nome</th>
                <th>Contacto</th>
                <th>NIF</th>
                <th>Viaturas</th>
                <th>Cliente desde</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(c => {
                const vehCount = data.vehicles.filter(v => v.ownerId === c.id).length
                return (
                  <tr key={c.id}>
                    <td>
                      <div style={{ fontWeight: 600 }}>{c.name}</div>
                      {c.notes && <div style={{ fontSize: 11, color: 'var(--txt-faint)' }}>{c.notes}</div>}
                    </td>
                    <td>
                      <div style={{ fontFamily: 'var(--font-mono)', fontSize: 12 }}>{c.phone || '—'}</div>
                      <div style={{ fontSize: 11, color: 'var(--txt-faint)' }}>{c.email || '—'}</div>
                    </td>
                    <td className="num">{c.nif || '—'}</td>
                    <td className="num">{vehCount}</td>
                    <td className="num">{c.createdAt || '—'}</td>
                    <td style={{ textAlign: 'right' }}>
                      <button className="btn btn-ghost btn-sm" onClick={() => open(c)}><Ico.edit /></button>
                      <button className="btn btn-ghost btn-sm btn-danger" onClick={() => del(c.id)}><Ico.trash /></button>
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
        title={editing?.id ? 'Editar cliente' : 'Novo cliente'}
        footer={<>
          <button className="btn" onClick={() => setShowForm(false)}>Cancelar</button>
          <button className="btn btn-primary" onClick={save}><Ico.check /> Guardar</button>
        </>}
      >
        {editing && (
          <div className="form-grid">
            <div className="form-row span-2">
              <label>Nome completo *</label>
              <input value={editing.name} onChange={e => setEditing({ ...editing, name: e.target.value })} placeholder="Ex.: Joana Silva" />
            </div>
            <div className="form-row">
              <label>Telemóvel</label>
              <input value={editing.phone} onChange={e => setEditing({ ...editing, phone: e.target.value })} placeholder="+351 9XX XXX XXX" />
            </div>
            <div className="form-row">
              <label>Email</label>
              <input type="email" value={editing.email} onChange={e => setEditing({ ...editing, email: e.target.value })} placeholder="email@exemplo.com" />
            </div>
            <div className="form-row">
              <label>NIF</label>
              <input value={editing.nif} onChange={e => setEditing({ ...editing, nif: e.target.value })} placeholder="9 dígitos" />
            </div>
            <div className="form-row">
              <label>Cliente desde</label>
              <input type="date" value={editing.createdAt || ''} onChange={e => setEditing({ ...editing, createdAt: e.target.value })} />
            </div>
            <div className="form-row span-2">
              <label>Morada</label>
              <input value={editing.address} onChange={e => setEditing({ ...editing, address: e.target.value })} placeholder="Rua, número, cidade" />
            </div>
            <div className="form-row span-2">
              <label>Notas</label>
              <textarea rows="3" value={editing.notes} onChange={e => setEditing({ ...editing, notes: e.target.value })} placeholder="VIP, allergies, preferências…" />
            </div>
          </div>
        )}
      </Modal>
    </>
  )
}
