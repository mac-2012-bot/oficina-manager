export function Tag({ tone = 'neutral', children, dot = true }) {
  return (
    <span className={`tag ${tone}`}>
      {dot && <span className="tag-dot" />}
      {children}
    </span>
  )
}

const STATUS = {
  orcamento: { label: 'Orçamento', tone: 'neutral' },
  diagnostico: { label: 'Diagnóstico', tone: 'info' },
  aguarda_pecas: { label: 'Aguarda peças', tone: 'warn' },
  em_progresso: { label: 'Em curso', tone: 'info' },
  concluido: { label: 'Concluído', tone: 'success' },
  cancelado: { label: 'Cancelado', tone: 'warn' },
  agendado: { label: 'Agendado', tone: 'neutral' },
  confirmado: { label: 'Confirmado', tone: 'info' },
  realizado: { label: 'Realizado', tone: 'success' },
  paga: { label: 'Paga', tone: 'success' },
  pendente: { label: 'Pendente', tone: 'warn' },
  vencida: { label: 'Vencida', tone: 'warn' },
}

export function StatusTag({ status }) {
  const meta = STATUS[status] || { label: status, tone: 'neutral' }
  return <Tag tone={meta.tone}>{meta.label}</Tag>
}
