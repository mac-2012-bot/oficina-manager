import { useState } from 'react'
import { store } from '../lib/store'
import { Ico } from '../components/Ico'
import { Modal } from '../components/Modal'
import { fmt } from '../lib/fmt'

const EMPTY = { name: '', sku: '', qty: 0, min: 5, price: 0, cost: 0, supplier: '' }

export function Inventory({ data, toast }) {
  const [search, setSearch] = useState('')
  const [editing, setEditing] = useState(null)
  const [showForm, setShowForm] = useState(false)
  const [filter, setFilter] = useState('all')

  const filtered = data.inventory.filter(p => {
    if (filter === 'low' && p.qty > p.min) return false
    if (filter === 'out' && p.qty > 0) return false
    if (search) {
      const hay = `${p.name} ${p.sku} ${p.supplier}`.toLowerCase()
      if (!hay.includes(search.toLowerCase())) return false
    }
    return true
  })

  const totals = {
    value: data.inventory.reduce((a, p) => a + p.qty * p.cost, 0),
    items: data.inventory.length,
    units: data.inventory.reduce((a, p) => a + p.qty, 0),
    low: data.inventory.filter(p => p.qty <= p.min).length,
  }

  const open = (p) => { setEditing(p || EMPTY); setShowForm(true) }

  const save = () => {
    if (!editing.name) { toast('Nome obrigatório'); return }
    const payload = { ...editing, qty: Number(editing.qty) || 0, min: Number(editing.min) || 0, price: Number(editing.price) || 0, cost: Number(editing.cost) || 0 }
    if (editing.id) { store.update('inventory', editing.id, payload); toast('Peça atualizada') }
    else { store.add('inventory', payload); toast('Peça adicionada') }
    setShowForm(false)
  }

  const del = (id) => {
    if (!confirm('Eliminar peça do stock?')) return
    store.remove('inventory', id)
    toast('Peça removida')
  }

  return (
    <>
      <div className="page-head">
        <div>
          <div className="page-eyebrow">Gestão</div>
          <h1 className="page-title">Stock</h1>
          <p className="page-sub">As peças que mantêm a oficina a trabalhar. Sabe sempre o que tens, e o que precisas de pedir.</p>
        </div>
        <div className="page-actions">
          <div className="search">
            <span className="search-ico"><Ico.search /></span>
            <input placeholder="Procurar peça, SKU, fornecedor…" value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <button className="btn btn-primary" onClick={() => open()}><Ico.plus /> Nova peça</button>
        </div>
      </div>

      <div className="kpi-grid">
        <div className="kpi accent">
          <div className="kpi-label">Valor em stock</div>
          <div className="kpi-value">{fmt.money(totals.value)}</div>
          <div className="kpi-delta">a custo</div>
        </div>
        <div className="kpi">
          <div className="kpi-label">Referências</div>
          <div className="kpi-value">{totals.items}</div>
          <div className="kpi-delta">{totals.units} unidades totais</div>
        </div>
        <div className={`kpi ${totals.low ? 'warn' : ''}`}>
          <div className="kpi-label">Stock crítico</div>
          <div className="kpi-value">{totals.low}</div>
          <div className="kpi-delta down">{totals.low > 0 ? 'repor urgente' : 'tudo certo'}</div>
        </div>
        <div className="kpi">
          <div className="kpi-label">Margem média</div>
          <div className="kpi-value">{totals.items ? Math.round(data.inventory.reduce((a, p) => a + ((p.price - p.cost) / (p.price || 1)) * 100, 0) / totals.items) : 0}%</div>
          <div className="kpi-delta">sobre preço venda</div>
        </div>
      </div>

      <div style={{ display: 'flex', gap: 6, marginBottom: 16 }}>
        <FilterChip active={filter === 'all'} onClick={() => setFilter('all')}>Tudo</FilterChip>
        <FilterChip active={filter === 'low'} onClick={() => setFilter('low')}>Stock baixo</FilterChip>
        <FilterChip active={filter === 'out'} onClick={() => setFilter('out')}>Em rutura</FilterChip>
      </div>

      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        {filtered.length === 0 ? (
          <div className="empty">
            <div className="empty-icon"><Ico.package /></div>
            <div className="empty-title">Sem peças</div>
            <div className="empty-sub">Adiciona a primeira referência ao stock.</div>
          </div>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>SKU</th>
                <th>Peça</th>
                <th>Fornecedor</th>
                <th>Stock</th>
                <th>Mínimo</th>
                <th>Custo</th>
                <th>PVP</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(p => {
                const low = p.qty <= p.min
                return (
                  <tr key={p.id} style={low ? { background: 'rgba(217, 111, 58, 0.04)' } : undefined}>
                    <td className="num" style={{ fontSize: 11, color: 'var(--txt-faint)' }}>{p.sku || '—'}</td>
                    <td style={{ fontWeight: 600 }}>{p.name}</td>
                    <td style={{ color: 'var(--txt-muted)' }}>{p.supplier || '—'}</td>
                    <td>
                      <span className={`tag ${low ? 'warn' : 'success'}`} dot={false}>
                        {p.qty} {p.qty === 1 ? 'unidade' : 'unidades'}
                      </span>
                    </td>
                    <td className="num" style={{ color: 'var(--txt-faint)' }}>{p.min}</td>
                    <td className="num">{fmt.money(p.cost)}</td>
                    <td className="num" style={{ color: 'var(--c-acid)' }}>{fmt.money(p.price)}</td>
                    <td style={{ textAlign: 'right' }}>
                      <button className="btn btn-ghost btn-sm" onClick={() => open(p)}><Ico.edit /></button>
                      <button className="btn btn-ghost btn-sm btn-danger" onClick={() => del(p.id)}><Ico.trash /></button>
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
        title={editing?.id ? 'Editar peça' : 'Nova peça'}
        footer={<>
          <button className="btn" onClick={() => setShowForm(false)}>Cancelar</button>
          <button className="btn btn-primary" onClick={save}><Ico.check /> Guardar</button>
        </>}
      >
        {editing && (
          <div className="form-grid">
            <div className="form-row span-2">
              <label>Nome da peça *</label>
              <input value={editing.name} onChange={e => setEditing({ ...editing, name: e.target.value })} placeholder="Ex.: Pastilhas travão (jogo)" />
            </div>
            <div className="form-row">
              <label>SKU</label>
              <input value={editing.sku} onChange={e => setEditing({ ...editing, sku: e.target.value })} placeholder="BRK-PAD-A12" />
            </div>
            <div className="form-row">
              <label>Fornecedor</label>
              <input value={editing.supplier} onChange={e => setEditing({ ...editing, supplier: e.target.value })} />
            </div>
            <div className="form-row">
              <label>Quantidade em stock</label>
              <input type="number" value={editing.qty} onChange={e => setEditing({ ...editing, qty: e.target.value })} />
            </div>
            <div className="form-row">
              <label>Stock mínimo (alerta)</label>
              <input type="number" value={editing.min} onChange={e => setEditing({ ...editing, min: e.target.value })} />
            </div>
            <div className="form-row">
              <label>Custo unitário</label>
              <input type="number" step="0.01" value={editing.cost} onChange={e => setEditing({ ...editing, cost: e.target.value })} />
            </div>
            <div className="form-row">
              <label>Preço de venda (PVP)</label>
              <input type="number" step="0.01" value={editing.price} onChange={e => setEditing({ ...editing, price: e.target.value })} />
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
      fontFamily: 'var(--font-mono)', fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.08em',
    }}>{children}</button>
  )
}
