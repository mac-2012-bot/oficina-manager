// Centralized data store with localStorage persistence
// + import/export JSON for backup

const STORAGE_KEY = 'oficina-manager:v1'
const SCHEMA_VERSION = 1

const DEFAULT_DATA = {
  version: SCHEMA_VERSION,
  garage: {
    name: 'Garage HQ',
    address: 'Rua das Oficinas, 42 — Lisboa',
    phone: '+351 210 000 000',
    nif: '500000000',
    currency: 'EUR',
  },
  clients: [],
  vehicles: [],
  jobs: [], // ordens de reparação
  services: [], // catálogo de serviços
  inventory: [], // stock de peças
  staff: [],
  appointments: [],
  invoices: [],
}

function read() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return seedData()
    const parsed = JSON.parse(raw)
    if (parsed.version !== SCHEMA_VERSION) {
      // future: migration logic
      return { ...seedData(), ...parsed, version: SCHEMA_VERSION }
    }
    return parsed
  } catch (e) {
    console.warn('Storage read failed', e)
    return seedData()
  }
}

function write(data) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
    return true
  } catch (e) {
    console.error('Storage write failed', e)
    return false
  }
}

function uid(prefix = 'id') {
  return `${prefix}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`
}

function seedData() {
  const today = new Date()
  const iso = (d) => new Date(d).toISOString().slice(0, 10)
  const minus = (days) => { const d = new Date(today); d.setDate(d.getDate() - days); return iso(d) }
  const plus = (days) => { const d = new Date(today); d.setDate(d.getDate() + days); return iso(d) }

  const services = [
    { id: uid('svc'), name: 'Mudança de óleo', durationMin: 45, price: 35, category: 'Manutenção' },
    { id: uid('svc'), name: 'Revisão completa', durationMin: 120, price: 180, category: 'Manutenção' },
    { id: uid('svc'), name: 'Substituição de travões', durationMin: 90, price: 220, category: 'Travões' },
    { id: uid('svc'), name: 'Alinhamento de direção', durationMin: 60, price: 45, category: 'Suspensão' },
    { id: uid('svc'), name: 'Diagnóstico eletrónico', durationMin: 30, price: 25, category: 'Diagnóstico' },
    { id: uid('svc'), name: 'Substituição bateria', durationMin: 20, price: 30, category: 'Eletricidade' },
    { id: uid('svc'), name: 'Carga de AC', durationMin: 45, price: 60, category: 'AC' },
  ]

  const inventory = [
    { id: uid('p'), name: 'Óleo 5W30 sintético (1L)', sku: 'OIL-5W30-1L', qty: 24, min: 10, price: 12.50, cost: 7.00, supplier: 'Lubripower' },
    { id: uid('p'), name: 'Filtro de óleo genérico', sku: 'FILT-OIL-G01', qty: 18, min: 8, price: 8.00, cost: 4.20, supplier: 'FilterMax' },
    { id: uid('p'), name: 'Pastilhas travão (jogo)', sku: 'BRK-PAD-A12', qty: 6, min: 8, price: 65.00, cost: 38.00, supplier: 'BrakePro' },
    { id: uid('p'), name: 'Bateria 12V 60Ah', sku: 'BAT-12V-60', qty: 4, min: 5, price: 95.00, cost: 58.00, supplier: 'PowerCell' },
    { id: uid('p'), name: 'Filtro de ar', sku: 'FILT-AIR-B22', qty: 12, min: 6, price: 15.00, cost: 7.50, supplier: 'FilterMax' },
    { id: uid('p'), name: 'Líquido travões DOT4 (1L)', sku: 'BRK-FL-DOT4', qty: 9, min: 5, price: 9.00, cost: 4.80, supplier: 'Lubripower' },
  ]

  const clients = [
    { id: uid('c'), name: 'Joana Silva', phone: '+351 912 345 678', email: 'joana.silva@example.com', nif: '245678901', address: 'Av. da República, 12 — Lisboa', notes: 'Cliente VIP', createdAt: minus(180) },
    { id: uid('c'), name: 'Pedro Costa', phone: '+351 936 112 233', email: 'pedro.costa@example.com', nif: '212345678', address: 'Rua Nova, 8 — Cascais', createdAt: minus(120) },
    { id: uid('c'), name: 'Mariana Alves', phone: '+351 961 887 766', email: 'm.alves@example.com', nif: '289012345', address: 'Travessa do Sol, 3 — Sintra', createdAt: minus(95) },
    { id: uid('c'), name: 'Rui Ferreira', phone: '+351 925 443 221', email: 'rui.f@example.com', nif: '256789012', address: 'Praça Central, 17 — Oeiras', createdAt: minus(60) },
    { id: uid('c'), name: 'Sofia Marques', phone: '+351 919 776 554', email: 'sofia.m@example.com', nif: '223456789', address: 'Rua das Flores, 9 — Lisboa', createdAt: minus(40) },
  ]

  const vehicles = [
    { id: uid('v'), plate: 'AB-12-CD', brand: 'Renault', model: 'Clio', year: 2018, km: 87320, fuel: 'Gasolina', ownerId: clients[0].id, color: 'Branco' },
    { id: uid('v'), plate: '23-XY-78', brand: 'BMW', model: '320d', year: 2020, km: 64100, fuel: 'Diesel', ownerId: clients[1].id, color: 'Preto' },
    { id: uid('v'), plate: 'PQ-45-LM', brand: 'Peugeot', model: '208', year: 2019, km: 71200, fuel: 'Gasolina', ownerId: clients[2].id, color: 'Cinza' },
    { id: uid('v'), plate: '90-OP-12', brand: 'Mercedes', model: 'A180', year: 2021, km: 35800, fuel: 'Diesel', ownerId: clients[3].id, color: 'Prata' },
    { id: uid('v'), plate: 'ZZ-99-AA', brand: 'Volkswagen', model: 'Golf', year: 2017, km: 142500, fuel: 'Diesel', ownerId: clients[4].id, color: 'Azul' },
  ]

  const staff = [
    { id: uid('s'), name: 'Carlos Mendes', role: 'Mecânico Chefe', phone: '+351 911 222 333', specialty: 'Motor e Transmissão' },
    { id: uid('s'), name: 'Tiago Rocha', role: 'Mecânico', phone: '+351 911 333 444', specialty: 'Eletricidade' },
    { id: uid('s'), name: 'Hugo Antunes', role: 'Mecânico', phone: '+351 911 444 555', specialty: 'Suspensão e Travões' },
    { id: uid('s'), name: 'Ana Reis', role: 'Receção', phone: '+351 911 555 666', specialty: 'Atendimento' },
  ]

  const jobs = [
    { id: uid('j'), code: 'ORC-2026-0001', vehicleId: vehicles[0].id, clientId: clients[0].id, status: 'concluido', services: [services[0].id, services[1].id], parts: [{ itemId: inventory[0].id, qty: 1, price: 12.50 }, { itemId: inventory[1].id, qty: 1, price: 8.00 }], notes: 'Revisão geral. Tudo ok.', openedAt: minus(45), closedAt: minus(44), labour: 0, mechanicId: staff[0].id },
    { id: uid('j'), code: 'ORC-2026-0002', vehicleId: vehicles[1].id, clientId: clients[1].id, status: 'em_progresso', services: [services[2].id], parts: [{ itemId: inventory[2].id, qty: 1, price: 65.00 }], notes: 'Pastilhas dianteiras gastas. Substituir e verificar discos.', openedAt: minus(2), closedAt: null, labour: 0, mechanicId: staff[2].id },
    { id: uid('j'), code: 'ORC-2026-0003', vehicleId: vehicles[2].id, clientId: clients[2].id, status: 'aguarda_pecas', services: [services[5].id], parts: [{ itemId: inventory[3].id, qty: 1, price: 95.00 }], notes: 'Aguardar bateria — encomenda prevista para sexta.', openedAt: minus(3), closedAt: null, labour: 0, mechanicId: staff[1].id },
    { id: uid('j'), code: 'ORC-2026-0004', vehicleId: vehicles[3].id, clientId: clients[3].id, status: 'diagnostico', services: [services[4].id], parts: [], notes: 'Luz motor acesa. Diagnosticar.', openedAt: minus(1), closedAt: null, labour: 0, mechanicId: staff[0].id },
    { id: uid('j'), code: 'ORC-2026-0005', vehicleId: vehicles[4].id, clientId: clients[4].id, status: 'orcamento', services: [services[3].id, services[1].id], parts: [], notes: 'Veículo puxa para a direita. Alinhamento + revisão.', openedAt: today.toISOString().slice(0,10), closedAt: null, labour: 0, mechanicId: null },
  ]

  const appointments = [
    { id: uid('a'), vehicleId: vehicles[0].id, clientId: clients[0].id, date: plus(2), time: '09:30', service: 'Revisão periódica', notes: '', status: 'agendado' },
    { id: uid('a'), vehicleId: vehicles[1].id, clientId: clients[1].id, date: plus(3), time: '14:00', service: 'Substituição travões', notes: 'Cliente prefere tarde', status: 'agendado' },
    { id: uid('a'), vehicleId: vehicles[2].id, clientId: clients[2].id, date: plus(1), time: '10:00', service: 'Colocação bateria', notes: 'Confirmar peça', status: 'confirmado' },
    { id: uid('a'), vehicleId: vehicles[3].id, clientId: clients[3].id, date: plus(5), time: '11:30', service: 'Diagnóstico', notes: '', status: 'agendado' },
  ]

  const invoices = [
    { id: uid('i'), number: 'FT 2026/0001', jobId: jobs[0].id, clientId: clients[0].id, date: minus(44), subtotal: 235.50, vat: 56.52, total: 292.02, status: 'paga', method: 'MB WAY' },
  ]

  return { ...DEFAULT_DATA, services, inventory, clients, vehicles, staff, jobs, appointments, invoices }
}

// ============ Public API ============
let state = read()
const listeners = new Set()

function getState() { return state }

function setState(updater) {
  state = typeof updater === 'function' ? updater(state) : { ...state, ...updater }
  write(state)
  listeners.forEach(fn => fn(state))
}

function subscribe(fn) {
  listeners.add(fn)
  return () => listeners.delete(fn)
}

function nextJobCode() {
  const year = new Date().getFullYear()
  const num = (state.jobs?.length || 0) + 1
  return `ORC-${year}-${String(num).padStart(4, '0')}`
}

// CRUD helpers
function add(collection, item) {
  const id = uid(collection.slice(0, 1))
  const newItem = { id, ...item }
  setState(s => ({ ...s, [collection]: [...(s[collection] || []), newItem] }))
  return newItem
}

function update(collection, id, patch) {
  setState(s => ({
    ...s,
    [collection]: s[collection].map(i => i.id === id ? { ...i, ...patch } : i)
  }))
}

function remove(collection, id) {
  setState(s => ({
    ...s,
    [collection]: s[collection].filter(i => i.id !== id)
  }))
}

// Backup / restore
function exportJSON() {
  return JSON.stringify(state, null, 2)
}

function importJSON(json) {
  const parsed = typeof json === 'string' ? JSON.parse(json) : json
  if (!parsed || typeof parsed !== 'object') throw new Error('JSON inválido')
  setState(s => ({ ...s, ...parsed, version: SCHEMA_VERSION }))
}

function resetAll() {
  state = seedData()
  write(state)
  listeners.forEach(fn => fn(state))
}

// Apply a parts delta to inventory: positive qty = restock, negative = consume
// Used so we can undo when editing/deleting a job.
function applyPartsDelta(inventory, parts, multiplier) {
  return inventory.map(item => {
    const consumed = parts.filter(p => p.itemId === item.id).reduce((a, p) => a + (Number(p.qty) || 0), 0)
    if (consumed === 0) return item
    return { ...item, qty: Math.max(0, item.qty - consumed * multiplier) }
  })
}

function diffParts(oldParts, newParts) {
  // return map itemId -> delta (positive = consume more, negative = restock)
  const out = {}
  const all = new Set([...(oldParts || []).map(p => p.itemId), ...(newParts || []).map(p => p.itemId)])
  all.forEach(id => {
    const oldQty = (oldParts || []).filter(p => p.itemId === id).reduce((a, p) => a + p.qty, 0)
    const newQty = (newParts || []).filter(p => p.itemId === id).reduce((a, p) => a + p.qty, 0)
    out[id] = newQty - oldQty
  })
  return out
}

function applyPartDiffs(inventory, diffs) {
  return inventory.map(item => {
    const delta = diffs[item.id]
    if (!delta) return item
    return { ...item, qty: Math.max(0, item.qty + delta) }
  })
}

// Higher-level job operations that keep inventory in sync
function createJob(payload) {
  let created
  setState(s => {
    const id = uid('j')
    created = { id, ...payload }
    return { ...s, jobs: [...s.jobs, created], inventory: applyPartsDelta(s.inventory, payload.parts || [], 1) }
  })
  return created
}

function updateJob(id, patch) {
  setState(s => {
    const old = s.jobs.find(j => j.id === id)
    if (!old) return s
    const newParts = patch.parts !== undefined ? patch.parts : old.parts
    const diffs = diffParts(old.parts, newParts)
    return {
      ...s,
      jobs: s.jobs.map(j => j.id === id ? { ...j, ...patch } : j),
      inventory: applyPartDiffs(s.inventory, diffs),
    }
  })
}

function deleteJob(id) {
  setState(s => {
    const old = s.jobs.find(j => j.id === id)
    if (!old) return s
    return {
      ...s,
      jobs: s.jobs.filter(j => j.id !== id),
      inventory: applyPartsDelta(s.inventory, old.parts || [], -1),
    }
  })
}

function createInvoice(payload) {
  let created
  setState(s => {
    const id = uid('i')
    created = { id, ...payload }
    let next = { ...s, invoices: [...s.invoices, created] }
    if (payload.status === 'paga' && payload.jobId) {
      next.jobs = next.jobs.map(j => j.id === payload.jobId ? { ...j, status: 'concluido', closedAt: payload.date } : j)
    }
    return next
  })
  return created
}

export const store = {
  getState, setState, subscribe, add, update, remove, uid, nextJobCode,
  exportJSON, importJSON, resetAll,
  createJob, updateJob, deleteJob, createInvoice,
}
