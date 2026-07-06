import { useState, useMemo, useRef, useEffect } from 'react'
import { Ico } from './Ico'
import { fmt } from '../lib/fmt'

export function GlobalSearch({ data, onNav }) {
  const [open, setOpen] = useState(false)
  const [q, setQ] = useState('')
  const inputRef = useRef(null)
  const wrapRef = useRef(null)

  useEffect(() => {
    const onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault()
        setOpen(true)
        setTimeout(() => inputRef.current?.focus(), 50)
      }
      if (e.key === 'Escape' && open) {
        setOpen(false)
        setQ('')
      }
    }
    const onClick = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false)
    }
    window.addEventListener('keydown', onKey)
    window.addEventListener('mousedown', onClick)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('mousedown', onClick)
    }
  }, [open])

  const results = useMemo(() => {
    if (!q || q.length < 2) return null
    const term = q.toLowerCase()
    const out = { clients: [], vehicles: [], jobs: [], services: [], inventory: [] }

    data.clients.forEach(c => {
      if (c.name?.toLowerCase().includes(term) || c.phone?.includes(term) || c.email?.toLowerCase().includes(term) || c.nif?.includes(term)) {
        out.clients.push(c)
      }
    })
    data.vehicles.forEach(v => {
      if (v.plate?.toLowerCase().includes(term) || v.model?.toLowerCase().includes(term) || v.brand?.toLowerCase().includes(term) || v.vin?.toLowerCase().includes(term)) {
        out.vehicles.push(v)
      }
    })
    data.jobs.forEach(j => {
      if (j.title?.toLowerCase().includes(term) || j.id?.toString().includes(term) || j.description?.toLowerCase().includes(term)) {
        out.jobs.push(j)
      }
    })
    data.services?.forEach(s => {
      if (s.name?.toLowerCase().includes(term)) out.services.push(s)
    })
    data.inventory?.forEach(p => {
      if (p.name?.toLowerCase().includes(term) || p.sku?.toLowerCase().includes(term)) {
        out.inventory.push(p)
      }
    })
    return out
  }, [q, data])

  const total = results
    ? results.clients.length + results.vehicles.length + results.jobs.length + results.services.length + results.inventory.length
    : 0

  const go = (page) => {
    onNav(page)
    setOpen(false)
    setQ('')
  }

  return (
    <div className="gsearch" ref={wrapRef}>
      <button className="gsearch-trigger" onClick={() => { setOpen(true); setTimeout(() => inputRef.current?.focus(), 50) }}>
        <span className="gsearch-ico">{Ico.search()}</span>
        <span className="gsearch-text">Pesquisar…</span>
        <span className="gsearch-kbd">⌘K</span>
      </button>

      {open && (
        <div className="gsearch-overlay" onClick={() => setOpen(false)}>
          <div className="gsearch-modal" onClick={e => e.stopPropagation()}>
            <div className="gsearch-input-wrap">
              <span className="gsearch-ico big">{Ico.search()}</span>
              <input
                ref={inputRef}
                value={q}
                onChange={e => setQ(e.target.value)}
                placeholder="Pesquisar clientes, viaturas, ordens, serviços, stock…"
                className="gsearch-input"
              />
              <button className="gsearch-close" onClick={() => { setOpen(false); setQ('') }}>{Ico.close()}</button>
            </div>

            <div className="gsearch-body">
              {!results && (
                <div className="gsearch-hint">
                  <div className="gsearch-hint-title">Pesquisa global</div>
                  <div className="gsearch-hint-sub">Encontre qualquer coisa: clientes, viaturas por matrícula, ordens, serviços, peças…</div>
                  <div className="gsearch-hint-tags">
                    <span>⌘K para abrir</span>
                    <span>Esc para fechar</span>
                    <span>↑↓ para navegar</span>
                  </div>
                </div>
              )}

              {results && total === 0 && (
                <div className="gsearch-empty">Sem resultados para "<b>{q}</b>"</div>
              )}

              {results && total > 0 && (
                <>
                  {results.clients.length > 0 && (
                    <div className="gsearch-group">
                      <div className="gsearch-group-label">Clientes <span className="gsearch-count">{results.clients.length}</span></div>
                      {results.clients.slice(0, 5).map(c => (
                        <button key={c.id} className="gsearch-item" onClick={() => go('clients')}>
                          <span className="gsearch-item-ico">{Ico.users()}</span>
                          <div className="gsearch-item-body">
                            <div className="gsearch-item-title">{c.name}</div>
                            <div className="gsearch-item-sub">{c.phone || c.email || c.nif || '—'}</div>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}

                  {results.vehicles.length > 0 && (
                    <div className="gsearch-group">
                      <div className="gsearch-group-label">Viaturas <span className="gsearch-count">{results.vehicles.length}</span></div>
                      {results.vehicles.slice(0, 5).map(v => (
                        <button key={v.id} className="gsearch-item" onClick={() => go('vehicles')}>
                          <span className="gsearch-item-ico">{Ico.car()}</span>
                          <div className="gsearch-item-body">
                            <div className="gsearch-item-title">{v.plate} <span className="gsearch-item-meta">· {v.model}</span></div>
                            <div className="gsearch-item-sub">{v.brand} {v.year ? `· ${v.year}` : ''}</div>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}

                  {results.jobs.length > 0 && (
                    <div className="gsearch-group">
                      <div className="gsearch-group-label">Ordens <span className="gsearch-count">{results.jobs.length}</span></div>
                      {results.jobs.slice(0, 5).map(j => {
                        const client = data.clients.find(c => c.id === j.clientId)
                        return (
                          <button key={j.id} className="gsearch-item" onClick={() => go('jobs')}>
                            <span className="gsearch-item-ico">{Ico.wrench()}</span>
                            <div className="gsearch-item-body">
                              <div className="gsearch-item-title">#{j.id} · {j.title}</div>
                              <div className="gsearch-item-sub">{client?.name || '—'} · {j.status}</div>
                            </div>
                          </button>
                        )
                      })}
                    </div>
                  )}

                  {results.services.length > 0 && (
                    <div className="gsearch-group">
                      <div className="gsearch-group-label">Serviços <span className="gsearch-count">{results.services.length}</span></div>
                      {results.services.slice(0, 5).map(s => (
                        <button key={s.id} className="gsearch-item" onClick={() => go('services')}>
                          <span className="gsearch-item-ico">{Ico.wrench()}</span>
                          <div className="gsearch-item-body">
                            <div className="gsearch-item-title">{s.name}</div>
                            <div className="gsearch-item-sub">{fmt.money(s.price)}</div>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}

                  {results.inventory.length > 0 && (
                    <div className="gsearch-group">
                      <div className="gsearch-group-label">Stock <span className="gsearch-count">{results.inventory.length}</span></div>
                      {results.inventory.slice(0, 5).map(p => (
                        <button key={p.id} className="gsearch-item" onClick={() => go('inventory')}>
                          <span className="gsearch-item-ico">{Ico.package()}</span>
                          <div className="gsearch-item-body">
                            <div className="gsearch-item-title">{p.name} <span className="gsearch-item-meta">{p.qty} em stock</span></div>
                            <div className="gsearch-item-sub">SKU: {p.sku || '—'}</div>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
