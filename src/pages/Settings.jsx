import { useState, useRef } from 'react'
import { store } from '../lib/store'
import { Ico } from '../components/Ico'

export function Settings({ data, toast }) {
  const fileRef = useRef(null)
  const [garage, setGarage] = useState(data.garage)
  const [staff, setStaff] = useState(data.staff || [])
  const [newStaff, setNewStaff] = useState({ name: '', role: 'Mecânico', phone: '', specialty: '' })

  const saveGarage = () => {
    store.setState({ garage })
    toast('Dados da oficina guardados')
  }

  const addStaff = () => {
    if (!newStaff.name) { toast('Nome obrigatório'); return }
    const s = store.add('staff', newStaff)
    setStaff([...staff, s])
    setNewStaff({ name: '', role: 'Mecânico', phone: '', specialty: '' })
    toast('Funcionário adicionado')
  }

  const delStaff = (id) => {
    if (!confirm('Remover funcionário?')) return
    store.remove('staff', id)
    setStaff(staff.filter(s => s.id !== id))
    toast('Funcionário removido')
  }

  const exportData = () => {
    const ts = new Date()
    const stamp = `${ts.getFullYear()}${String(ts.getMonth() + 1).padStart(2, '0')}${String(ts.getDate()).padStart(2, '0')}-${String(ts.getHours()).padStart(2, '0')}${String(ts.getMinutes()).padStart(2, '0')}`
    const json = store.exportJSON()
    const blob = new Blob([json], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `oficina-backup-${stamp}.json`
    a.click()
    URL.revokeObjectURL(url)
    // also copy to clipboard as a fallback / quick share
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(json).then(
        () => toast('Backup descarregado e copiado para área de transferência'),
        () => toast('Backup descarregado')
      )
    } else {
      toast('Backup descarregado')
    }
  }

  const importData = (file) => {
    const reader = new FileReader()
    reader.onload = (e) => {
      try {
        const text = e.target.result
        const parsed = JSON.parse(text)
        if (!parsed || typeof parsed !== 'object') throw new Error('ficheiro não é um objeto JSON')
        if (!Array.isArray(parsed.clients) || !Array.isArray(parsed.jobs)) {
          throw new Error('estrutura inválida (faltam coleções esperadas)')
        }
        if (!confirm(`Isto vai substituir TODOS os dados atuais por ${parsed.clients.length} clientes, ${parsed.jobs?.length || 0} ordens, etc. Continuar?`)) {
          return
        }
        store.importJSON(text)
        toast('Backup restaurado com sucesso')
      } catch (err) {
        toast('Ficheiro inválido: ' + err.message)
      }
    }
    reader.readAsText(file)
  }

  const importFromText = () => {
    const text = prompt('Cola aqui o JSON do backup:')
    if (!text) return
    try {
      const parsed = JSON.parse(text)
      if (!parsed || typeof parsed !== 'object') throw new Error('JSON não é um objeto')
      store.importJSON(text)
      toast('Backup restaurado via clipboard')
    } catch (err) {
      toast('JSON inválido: ' + err.message)
    }
  }

  const reset = () => {
    if (!confirm('Atenção: isto vai substituir todos os dados pelos exemplos iniciais. Continuar?')) return
    store.resetAll()
    toast('Dados repostos')
  }

  return (
    <>
      <div className="page-head">
        <div>
          <div className="page-eyebrow">Sistema</div>
          <h1 className="page-title">Configurações</h1>
          <p className="page-sub">Dados da oficina, equipa, e a sério: backup. Faz um agora, não chores depois.</p>
        </div>
      </div>

      <div className="grid-2">
        <div className="card">
          <div className="card-head">
            <div>
              <div className="card-sub">Identidade</div>
              <div className="card-title">A tua oficina</div>
            </div>
          </div>
          <div className="form-grid">
            <div className="form-row span-2">
              <label>Nome</label>
              <input value={garage.name} onChange={e => setGarage({ ...garage, name: e.target.value })} />
            </div>
            <div className="form-row">
              <label>Telefone</label>
              <input value={garage.phone} onChange={e => setGarage({ ...garage, phone: e.target.value })} />
            </div>
            <div className="form-row">
              <label>NIF</label>
              <input value={garage.nif} onChange={e => setGarage({ ...garage, nif: e.target.value })} />
            </div>
            <div className="form-row span-2">
              <label>Morada</label>
              <input value={garage.address} onChange={e => setGarage({ ...garage, address: e.target.value })} />
            </div>
          </div>
          <div style={{ marginTop: 16 }}>
            <button className="btn btn-primary" onClick={saveGarage}><Ico.check /> Guardar</button>
          </div>
        </div>

        <div className="card">
          <div className="card-head">
            <div>
              <div className="card-sub">Backup & dados</div>
              <div className="card-title">Os teus dados</div>
            </div>
          </div>
          <p style={{ fontSize: 13, color: 'var(--txt-muted)', marginBottom: 16 }}>
            Tudo é guardado no teu browser. Faz backup regularmente, e usa o mesmo ficheiro para mudar de dispositivo.
          </p>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button className="btn btn-primary" onClick={exportData}><Ico.download /> Exportar JSON</button>
            <button className="btn" onClick={() => fileRef.current?.click()}><Ico.upload /> Importar ficheiro</button>
            <input ref={fileRef} type="file" accept="application/json" style={{ display: 'none' }} onChange={e => { e.target.files?.[0] && importData(e.target.files[0]); e.target.value = '' }} />
            <button className="btn" onClick={importFromText}><Ico.clipboard /> Colar JSON</button>
            <button className="btn btn-danger" onClick={reset}><Ico.trash /> Repor exemplos</button>
          </div>
          <div style={{ marginTop: 20, padding: 12, background: 'var(--bg-elevated)', borderRadius: 4, fontSize: 12, color: 'var(--txt-muted)', fontFamily: 'var(--font-mono)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '3px 0' }}><span>clientes</span><span>{data.clients.length}</span></div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '3px 0' }}><span>viaturas</span><span>{data.vehicles.length}</span></div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '3px 0' }}><span>ordens</span><span>{data.jobs.length}</span></div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '3px 0' }}><span>peças em stock</span><span>{data.inventory.length}</span></div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '3px 0' }}><span>faturas</span><span>{data.invoices.length}</span></div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '3px 0' }}><span>funcionários</span><span>{data.staff.length}</span></div>
          </div>
        </div>
      </div>

      <div className="card" style={{ marginTop: 16 }}>
        <div className="card-head">
          <div>
            <div className="card-sub">{staff.length} {staff.length === 1 ? 'pessoa' : 'pessoas'}</div>
            <div className="card-title">Equipa</div>
          </div>
        </div>
        <table className="table">
          <thead>
            <tr><th>Nome</th><th>Função</th><th>Especialidade</th><th>Contacto</th><th></th></tr>
          </thead>
          <tbody>
            {staff.map(s => (
              <tr key={s.id}>
                <td style={{ fontWeight: 600 }}>{s.name}</td>
                <td><span className="tag">{s.role}</span></td>
                <td style={{ color: 'var(--txt-muted)' }}>{s.specialty || '—'}</td>
                <td className="num" style={{ fontSize: 12 }}>{s.phone || '—'}</td>
                <td style={{ textAlign: 'right' }}>
                  <button className="btn btn-ghost btn-sm btn-danger" onClick={() => delStaff(s.id)}><Ico.trash /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <div style={{ marginTop: 16, padding: 16, background: 'var(--bg-elevated)', borderRadius: 6 }}>
          <div className="form-grid">
            <div className="form-row">
              <label>Nome</label>
              <input value={newStaff.name} onChange={e => setNewStaff({ ...newStaff, name: e.target.value })} placeholder="Ex.: Ricardo Silva" />
            </div>
            <div className="form-row">
              <label>Função</label>
              <select value={newStaff.role} onChange={e => setNewStaff({ ...newStaff, role: e.target.value })}>
                <option>Mecânico Chefe</option>
                <option>Mecânico</option>
                <option>Receção</option>
                <option>Gerente</option>
              </select>
            </div>
            <div className="form-row">
              <label>Especialidade</label>
              <input value={newStaff.specialty} onChange={e => setNewStaff({ ...newStaff, specialty: e.target.value })} placeholder="Motor, travões…" />
            </div>
            <div className="form-row">
              <label>Contacto</label>
              <input value={newStaff.phone} onChange={e => setNewStaff({ ...newStaff, phone: e.target.value })} placeholder="+351 9XX XXX XXX" />
            </div>
          </div>
          <button className="btn btn-primary" onClick={addStaff} style={{ marginTop: 8 }}><Ico.plus /> Adicionar à equipa</button>
        </div>
      </div>
    </>
  )
}
