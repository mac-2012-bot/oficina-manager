// Print invoice in a clean A4 template
export function printInvoice(invoice, data, garage) {
  const client = data.clients.find(c => c.id === invoice.clientId)
  const job = data.jobs.find(j => j.id === invoice.jobId)
  const vehicle = job ? data.vehicles.find(v => v.id === job.vehicleId) : null

  const items = []
  if (job) {
    ;(job.services || []).forEach(sid => {
      const s = data.services.find(x => x.id === sid)
      if (s) items.push({ type: 'Mão-de-obra', desc: s.name, qty: 1, price: s.price || 0 })
    })
    ;(job.parts || []).forEach(p => {
      items.push({ type: 'Peça', desc: p.name || 'Peça', qty: p.qty || 1, price: p.price || 0 })
    })
  }

  const itemsHtml = items.length === 0
    ? '<tr><td colspan="5" style="text-align:center;color:#94a3b8;padding:24px;">Sem itens</td></tr>'
    : items.map(i => `
        <tr>
          <td style="color:#64748b;font-size:11px;text-transform:uppercase;letter-spacing:0.05em;">${i.type}</td>
          <td>${i.desc}</td>
          <td style="text-align:center;">${i.qty}</td>
          <td style="text-align:right;">${(i.price).toFixed(2)} €</td>
          <td style="text-align:right;font-weight:600;">${(i.qty * i.price).toFixed(2)} €</td>
        </tr>
      `).join('')

  const html = `
    <div class="invoice">
      <div class="invoice-head">
        <div>
          <div class="brand">${garage?.name || 'OFICINA'}</div>
          <div class="brand-info">
            ${garage?.address || ''}<br>
            ${garage?.nif ? `NIF: ${garage.nif}` : ''} ${garage?.phone ? `· Tel: ${garage.phone}` : ''}
          </div>
        </div>
        <div style="text-align:right;">
          <div class="doc-type">Fatura</div>
          <div class="doc-num">${invoice.number || invoice.id}</div>
          <div class="doc-date">Emitida em ${formatDate(invoice.date || invoice.issuedAt)}</div>
          ${invoice.dueDate ? `<div class="doc-date">Vencimento: ${formatDate(invoice.dueDate)}</div>` : ''}
        </div>
      </div>

      <div class="parties">
        <div class="party">
          <div class="party-label">Cliente</div>
          <div class="party-name">${client?.name || '—'}</div>
          <div class="party-info">
            ${client?.address || ''} ${client?.postal ? `· ${client.postal}` : ''}<br>
            ${client?.nif ? `NIF: ${client.nif}` : ''}
            ${client?.email ? `<br>${client.email}` : ''}
          </div>
        </div>
        ${vehicle ? `
        <div class="party">
          <div class="party-label">Viatura</div>
          <div class="party-name">${vehicle.plate}</div>
          <div class="party-info">
            ${vehicle.brand} ${vehicle.model} ${vehicle.year || ''}<br>
            ${vehicle.vin ? `VIN: ${vehicle.vin}` : ''}
            ${vehicle.km ? `<br>${vehicle.km.toLocaleString('pt-PT')} km` : ''}
          </div>
        </div>
        ` : ''}
      </div>

      <table class="items">
        <thead>
          <tr>
            <th style="width:100px;">Tipo</th>
            <th>Descrição</th>
            <th style="width:60px;text-align:center;">Qtd</th>
            <th style="width:100px;text-align:right;">Preço</th>
            <th style="width:120px;text-align:right;">Total</th>
          </tr>
        </thead>
        <tbody>${itemsHtml}</tbody>
      </table>

      <div class="totals">
        <div class="totals-grid">
          <div><span>Subtotal</span><strong>${(invoice.subtotal || 0).toFixed(2)} €</strong></div>
          <div><span>IVA (${((invoice.vatRate || 0.23) * 100).toFixed(0)}%)</span><strong>${(invoice.vat || 0).toFixed(2)} €</strong></div>
          <div class="total-final"><span>TOTAL</span><strong>${(invoice.total || 0).toFixed(2)} €</strong></div>
        </div>
      </div>

      <div class="footer-area">
        <div class="payment">
          <div class="payment-label">Estado do pagamento</div>
          <div class="payment-status payment-${invoice.status || 'pendente'}">${(invoice.status || 'pendente').toUpperCase()}</div>
        </div>
        <div class="thanks">Obrigado pela preferência.</div>
      </div>

      <div class="doc-footer">
        <span>${garage?.name || 'Oficina Manager'} · ${new Date().getFullYear()}</span>
        <span>Documento processado por computador</span>
      </div>
    </div>

    <div class="no-print" style="margin-top: 24px; text-align: center; display: flex; gap: 12px; justify-content: center;">
      <button onclick="window.print()" style="background: #0f172a; color: #fff; border: 0; padding: 12px 32px; border-radius: 6px; cursor: pointer; font-size: 14px; font-weight: 600;">🖨 Imprimir / Guardar PDF</button>
      <button onclick="window.close()" style="background: transparent; color: #0f172a; border: 1px solid #0f172a; padding: 12px 32px; border-radius: 6px; cursor: pointer; font-size: 14px;">Fechar</button>
    </div>
  `

  const w = window.open('', '_blank', 'width=900,height=1100')
  w.document.write(`<!doctype html>
<html><head>
<meta charset="utf-8">
<title>${invoice.number || 'Fatura'}</title>
<style>
  * { box-sizing: border-box; }
  body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; color: #0f172a; margin: 0; padding: 40px; background: #f8fafc; }
  .invoice {
    max-width: 800px;
    margin: 0 auto;
    background: #fff;
    padding: 48px;
    box-shadow: 0 4px 24px rgba(0,0,0,0.08);
    border-radius: 4px;
  }
  .invoice-head {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    padding-bottom: 32px;
    border-bottom: 2px solid #0f172a;
    margin-bottom: 32px;
  }
  .brand {
    font-family: 'Archivo Black', system-ui, sans-serif;
    font-size: 28px;
    letter-spacing: 0.04em;
    margin-bottom: 6px;
  }
  .brand-info {
    font-size: 12px;
    color: #64748b;
    line-height: 1.6;
  }
  .doc-type {
    font-size: 11px;
    text-transform: uppercase;
    letter-spacing: 0.1em;
    color: #64748b;
    margin-bottom: 4px;
  }
  .doc-num {
    font-family: 'Archivo Black', system-ui, sans-serif;
    font-size: 22px;
    margin-bottom: 8px;
  }
  .doc-date { font-size: 12px; color: #64748b; }
  .parties {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 32px;
    margin-bottom: 32px;
    padding-bottom: 24px;
    border-bottom: 1px solid #e2e8f0;
  }
  .party-label {
    font-size: 10px;
    text-transform: uppercase;
    letter-spacing: 0.1em;
    color: #64748b;
    margin-bottom: 6px;
    font-weight: 600;
  }
  .party-name {
    font-size: 16px;
    font-weight: 600;
    margin-bottom: 4px;
  }
  .party-info {
    font-size: 12px;
    color: #64748b;
    line-height: 1.6;
  }
  .items {
    width: 100%;
    border-collapse: collapse;
    margin-bottom: 24px;
    font-size: 13px;
  }
  .items th {
    text-align: left;
    padding: 10px 8px;
    background: #0f172a;
    color: #fff;
    font-weight: 600;
    text-transform: uppercase;
    font-size: 10px;
    letter-spacing: 0.08em;
  }
  .items td {
    padding: 12px 8px;
    border-bottom: 1px solid #e2e8f0;
  }
  .totals {
    display: flex;
    justify-content: flex-end;
    margin-bottom: 32px;
  }
  .totals-grid {
    width: 280px;
  }
  .totals-grid > div {
    display: flex;
    justify-content: space-between;
    padding: 6px 0;
    font-size: 13px;
  }
  .totals-grid span { color: #64748b; }
  .total-final {
    border-top: 2px solid #0f172a;
    margin-top: 8px;
    padding-top: 12px !important;
    font-size: 16px !important;
  }
  .total-final strong {
    font-family: 'Archivo Black', system-ui, sans-serif;
  }
  .footer-area {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding-top: 24px;
    border-top: 1px solid #e2e8f0;
  }
  .payment-label {
    font-size: 10px;
    text-transform: uppercase;
    letter-spacing: 0.1em;
    color: #64748b;
    margin-bottom: 4px;
  }
  .payment-status {
    display: inline-block;
    padding: 4px 12px;
    border-radius: 4px;
    font-size: 12px;
    font-weight: 700;
    letter-spacing: 0.05em;
  }
  .payment-paga, .payment-pago { background: #d1fae5; color: #065f46; }
  .payment-pendente { background: #fef3c7; color: #92400e; }
  .payment-vencida { background: #fee2e2; color: #991b1b; }
  .payment-anulado { background: #e2e8f0; color: #475569; }
  .thanks {
    font-style: italic;
    color: #64748b;
    font-size: 13px;
  }
  .doc-footer {
    display: flex;
    justify-content: space-between;
    margin-top: 40px;
    padding-top: 16px;
    border-top: 1px solid #e2e8f0;
    font-size: 10px;
    color: #94a3b8;
  }
  @media print {
    body { background: #fff; padding: 0; }
    .invoice { box-shadow: none; padding: 32px; max-width: 100%; }
    .no-print { display: none !important; }
  }
</style>
</head><body>${html}</body></html>`)
  w.document.close()
}

function formatDate(d) {
  if (!d) return '—'
  const x = new Date(d)
  if (isNaN(x)) return d
  return x.toLocaleDateString('pt-PT', { day: '2-digit', month: 'long', year: 'numeric' })
}
