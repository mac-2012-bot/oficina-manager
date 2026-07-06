import { useMemo } from 'react'
import { fmt } from '../lib/fmt'
import { Ico } from '../components/Ico'
import { GarageArt } from '../components/GarageArt'
import { StatusTag } from '../components/Tag'
import { BarChart, DonutChart } from '../components/Charts'

function jobTotal(job, data) {
  const services = (job.services || []).map(id => data.services.find(s => s.id === id)).filter(Boolean)
  const labour = services.reduce((a, s) => a + (s.price || 0), 0)
  const parts = (job.parts || []).reduce((a, p) => a + p.qty * p.price, 0)
  return labour + parts
}

const MONTH_PT = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez']

export function Dashboard({ data, onNav }) {
  const stats = useMemo(() => {
    const open = data.jobs.filter(j => j.status !== 'concluido' && j.status !== 'cancelado')
    const closed = data.jobs.filter(j => j.status === 'concluido')
    const revenue = closed.reduce((sum, j) => sum + jobTotal(j, data), 0)

    const lowStock = data.inventory.filter(p => p.qty <= p.min)
    const today = new Date().toISOString().slice(0, 10)
    const upcoming = data.appointments
      .filter(a => a.status !== 'realizado' && a.status !== 'cancelado' && a.date >= today)
      .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time))
      .slice(0, 5)

    const pipeline = {
      orcamento: data.jobs.filter(j => j.status === 'orcamento').length,
      diagnostico: data.jobs.filter(j => j.status === 'diagnostico').length,
      aguarda_pecas: data.jobs.filter(j => j.status === 'aguarda_pecas').length,
      em_progresso: data.jobs.filter(j => j.status === 'em_progresso').length,
    }

    // Faturação últimos 6 meses
    const now = new Date()
    const monthly = []
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
      const m = d.getMonth(), y = d.getFullYear()
      const total = data.jobs
        .filter(j => j.status === 'concluido' && j.closedAt)
        .filter(j => {
          const cd = new Date(j.closedAt)
          return cd.getMonth() === m && cd.getFullYear() === y
        })
        .reduce((sum, j) => sum + jobTotal(j, data), 0)
      monthly.push({ label: MONTH_PT[m], value: total })
    }
    const lastMonth = monthly[monthly.length - 2]?.value || 0
    const thisMonth = monthly[monthly.length - 1]?.value || 0
    const delta = lastMonth > 0 ? Math.round(((thisMonth - lastMonth) / lastMonth) * 100) : (thisMonth > 0 ? 100 : 0)

    // Top clientes por valor
    const clientRevenue = data.clients.map(c => {
      const jobs = data.jobs.filter(j => j.clientId === c.id && j.status === 'concluido')
      const total = jobs.reduce((sum, j) => sum + jobTotal(j, data), 0)
      return { client: c, total, jobs: jobs.length }
    }).filter(x => x.total > 0).sort((a, b) => b.total - a.total).slice(0, 5)

    // Distribuição de serviços (pie/donut)
    const serviceCount = {}
    data.jobs.forEach(j => {
      (j.services || []).forEach(sid => {
        const s = data.services.find(x => x.id === sid)
        if (s) serviceCount[s.category] = (serviceCount[s.category] || 0) + 1
      })
    })
    const donutColors = ['#e8ff3a', '#6ab7ff', '#d96f3a', '#9d8eff', '#3ad9a3', '#ff6ab7']
    const donutSegments = Object.entries(serviceCount)
      .map(([cat, value], i) => ({ label: cat, value, color: donutColors[i % donutColors.length] }))
      .sort((a, b) => b.value - a.value)
    const topService = donutSegments[0]

    return { open, closed, revenue, lowStock, upcoming, pipeline, monthly, delta, clientRevenue, donutSegments, topService }
  }, [data])

  return (
    <>
      <div className="page-head">
        <div>
          <div className="page-eyebrow">Visão geral</div>
          <h1 className="page-title">Hoje, no chão da oficina</h1>
          <p className="page-sub">O estado da oficina em tempo real. Atualizado a partir do teu localStorage.</p>
        </div>
      </div>

      <div className="hero">
        <div className="hero-content">
          <div className="page-eyebrow">{data.garage.name}</div>
          <h2 className="hero-title">Bem-vindo de volta, <em>Chefe</em>.</h2>
          <p className="hero-sub">{stats.open.length} ordens em curso, {stats.upcoming.length} marcações próximas e stock a precisar de atenção em {stats.lowStock.length} artigos.</p>
          <div className="hero-stats">
            <div>
              <div className="hero-stat-num">{data.clients.length}</div>
              <div className="hero-stat-lbl">Clientes</div>
            </div>
            <div>
              <div className="hero-stat-num">{data.vehicles.length}</div>
              <div className="hero-stat-lbl">Viaturas</div>
            </div>
            <div>
              <div className="hero-stat-num">{data.jobs.length}</div>
              <div className="hero-stat-lbl">Ordens totais</div>
            </div>
          </div>
        </div>
        <div className="hero-art"><GarageArt /></div>
      </div>

      <div className="kpi-grid">
        <div className="kpi accent">
          <div className="kpi-label">Faturação total</div>
          <div className="kpi-value">{fmt.money(stats.revenue)}</div>
          <div className={`kpi-delta ${stats.delta >= 0 ? 'up' : 'down'}`}>
            {stats.delta >= 0 ? <Ico.arrowUp /> : <Ico.arrowDown />} {stats.delta >= 0 ? '+' : ''}{stats.delta}% este mês
          </div>
        </div>
        <div className="kpi">
          <div className="kpi-label">Ordens em curso</div>
          <div className="kpi-value">{stats.open.length}</div>
          <div className="kpi-delta">mecânicos ativos: {data.staff.length}</div>
        </div>
        <div className="kpi">
          <div className="kpi-label">Próximas marcações</div>
          <div className="kpi-value">{stats.upcoming.length}</div>
          <div className="kpi-delta">a partir de hoje</div>
        </div>
        <div className={`kpi ${stats.lowStock.length ? 'warn' : ''}`}>
          <div className="kpi-label">Stock crítico</div>
          <div className="kpi-value">{stats.lowStock.length}</div>
          <div className="kpi-delta down">{stats.lowStock.length > 0 ? 'requer atenção' : 'tudo em ordem'}</div>
        </div>
      </div>

      <div className="grid-2" style={{ marginBottom: 16 }}>
        <div className="card">
          <div className="card-head">
            <div>
              <div className="card-sub">Últimos 6 meses · ordens concluídas</div>
              <div className="card-title">Faturação</div>
            </div>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: 18, color: 'var(--c-acid)' }}>
              {fmt.money(stats.monthly.reduce((a, m) => a + m.value, 0))}
            </div>
          </div>
          <BarChart data={stats.monthly} height={140} />
        </div>

        <div className="card">
          <div className="card-head">
            <div>
              <div className="card-sub">Por categoria</div>
              <div className="card-title">Serviços executados</div>
            </div>
            {stats.topService && <div style={{ textAlign: 'right' }}>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--txt-faint)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Top</div>
              <div style={{ fontSize: 13, color: 'var(--c-acid)' }}>{stats.topService.label}</div>
            </div>}
          </div>
          {stats.donutSegments.length === 0 ? (
            <div style={{ padding: 30, textAlign: 'center', color: 'var(--txt-faint)', fontSize: 12 }}>
              Sem dados ainda.
            </div>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
              <DonutChart segments={stats.donutSegments} centerValue={stats.donutSegments.reduce((a, s) => a + s.value, 0)} centerLabel="serviços" />
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 8 }}>
                {stats.donutSegments.slice(0, 6).map((s, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12 }}>
                    <span style={{ width: 10, height: 10, background: s.color, borderRadius: 2, flexShrink: 0 }} />
                    <span style={{ flex: 1, color: 'var(--txt-muted)' }}>{s.label}</span>
                    <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--txt-primary)' }}>{s.value}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="grid-3">
        <div className="card">
          <div className="card-head">
            <div>
              <div className="card-sub">Ordens · estado atual</div>
              <div className="card-title">Pipeline de trabalho</div>
            </div>
            <button className="btn btn-ghost btn-sm" onClick={() => onNav('jobs')}>Ver tudo →</button>
          </div>
          <div className="pipeline" style={{ marginTop: 0 }}>
            <PipelineCol label="Orçamento" count={stats.pipeline.orcamento} />
            <PipelineCol label="Diagnóstico" count={stats.pipeline.diagnostico} />
            <PipelineCol label="Aguarda peças" count={stats.pipeline.aguarda_pecas} warn />
            <PipelineCol label="Em curso" count={stats.pipeline.em_progresso} />
          </div>
        </div>

        <div className="card">
          <div className="card-head">
            <div>
              <div className="card-sub">Top 5 · valor total</div>
              <div className="card-title">Melhores clientes</div>
            </div>
          </div>
          {stats.clientRevenue.length === 0 ? (
            <div style={{ padding: 30, textAlign: 'center', color: 'var(--txt-faint)', fontSize: 12 }}>
              Sem ordens concluídas ainda.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {stats.clientRevenue.map((x, i) => {
                const pct = (x.total / stats.clientRevenue[0].total) * 100
                return (
                  <div key={x.client.id}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                      <span style={{ fontSize: 12, fontWeight: 600 }}>{i + 1}. {x.client.name}</span>
                      <span style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--c-acid)' }}>{fmt.money(x.total)}</span>
                    </div>
                    <div style={{ height: 4, background: 'var(--bg-elevated)', borderRadius: 2, overflow: 'hidden' }}>
                      <div style={{ height: '100%', width: `${pct}%`, background: 'var(--c-acid)', opacity: 0.85 }} />
                    </div>
                    <div style={{ fontSize: 10, color: 'var(--txt-faint)', fontFamily: 'var(--font-mono)', marginTop: 3 }}>
                      {x.jobs} {x.jobs === 1 ? 'ordem' : 'ordens'}
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>

      <div className="grid-2" style={{ marginTop: 16 }}>
        <div className="card">
          <div className="card-head">
            <div>
              <div className="card-sub">A partir de hoje</div>
              <div className="card-title">Próximas marcações</div>
            </div>
            <button className="btn btn-ghost btn-sm" onClick={() => onNav('appointments')}>Ver agenda →</button>
          </div>
          {stats.upcoming.length === 0 ? (
            <div className="empty" style={{ padding: '20px 0' }}>
              <div className="empty-title">Sem marcações</div>
              <div className="empty-sub">Tudo tranquilo na agenda.</div>
            </div>
          ) : stats.upcoming.map(a => {
            const client = data.clients.find(c => c.id === a.clientId)
            const vehicle = data.vehicles.find(v => v.id === a.vehicleId)
            return (
              <div key={a.id} style={{ padding: '12px 0', borderBottom: '1px solid var(--border-soft)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                  <strong style={{ fontSize: 13 }}>{client?.name || '—'}</strong>
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--txt-muted)' }}>{fmt.dateShort(a.date)} · {a.time}</span>
                </div>
                <div style={{ fontSize: 12, color: 'var(--txt-muted)' }}>
                  {vehicle ? `${vehicle.brand} ${vehicle.model} · ${vehicle.plate}` : '—'} · {a.service}
                </div>
              </div>
            )
          })}
        </div>

        <div className="card">
          <div className="card-head">
            <div>
              <div className="card-sub">Últimas abertas</div>
              <div className="card-title">Atividade recente</div>
            </div>
            <button className="btn btn-ghost btn-sm" onClick={() => onNav('jobs')}>Ver tudo →</button>
          </div>
          {data.jobs.slice().sort((a, b) => (b.openedAt || '').localeCompare(a.openedAt || '')).slice(0, 5).map(j => {
            const c = data.clients.find(x => x.id === j.clientId)
            const v = data.vehicles.find(x => x.id === j.vehicleId)
            return (
              <div key={j.id} style={{ padding: '12px 0', borderBottom: '1px solid var(--border-soft)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--c-acid)' }}>{j.code}</span>
                    <StatusTag status={j.status} />
                  </div>
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--txt-faint)' }}>{fmt.relTime(j.openedAt)}</span>
                </div>
                <div style={{ fontSize: 12, color: 'var(--txt-muted)' }}>
                  {c?.name || '—'} · {v ? `${v.brand} ${v.model}` : '—'}
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </>
  )
}

function PipelineCol({ label, count, warn }) {
  return (
    <div className="pipeline-col">
      <div className="pipeline-col-head">
        <span className="pipeline-col-title">{label}</span>
        <span className="pipeline-col-count" style={warn ? { color: 'var(--c-rust)' } : undefined}>{count}</span>
      </div>
      <div style={{ textAlign: 'center', padding: '20px 0', color: 'var(--txt-faint)', fontFamily: 'var(--font-mono)', fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.1em' }}>
        {count === 0 ? 'vazio' : `${count} ${count === 1 ? 'ordem' : 'ordens'}`}
      </div>
    </div>
  )
}
