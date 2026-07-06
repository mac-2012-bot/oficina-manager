// Simple auth system (client-side demo, NOT for production)

const AUTH_KEY = 'oficina.auth'
const SESSION_KEY = 'oficina.session'

const DEFAULT_ACCOUNTS = [
  {
    id: 'u1',
    username: 'admin',
    password: 'admin123',
    name: 'Sérgio Reis',
    role: 'Gerente',
    avatar: 'SR',
  },
  {
    id: 'u2',
    username: 'mecanico',
    password: 'mecanico123',
    name: 'João Silva',
    role: 'Mecânico',
    avatar: 'JS',
  },
  {
    id: 'u3',
    username: 'rececao',
    password: 'rececao123',
    name: 'Maria Costa',
    role: 'Receção',
    avatar: 'MC',
  },
]

function loadAccounts() {
  try {
    const raw = localStorage.getItem(AUTH_KEY)
    if (raw) return JSON.parse(raw)
  } catch {}
  return DEFAULT_ACCOUNTS
}

function saveAccounts(accounts) {
  try {
    localStorage.setItem(AUTH_KEY, JSON.stringify(accounts))
  } catch {}
}

export function getAccounts() {
  return loadAccounts()
}

export function login(username, password) {
  const accounts = loadAccounts()
  const user = accounts.find(a => a.username === username && a.password === password)
  if (!user) return { ok: false, error: 'Credenciais inválidas' }
  const session = {
    id: user.id,
    username: user.username,
    name: user.name,
    role: user.role,
    avatar: user.avatar,
    loginAt: Date.now(),
  }
  try {
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(session))
  } catch {}
  return { ok: true, session }
}

export function logout() {
  try {
    sessionStorage.removeItem(SESSION_KEY)
  } catch {}
}

export function getSession() {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY)
    if (raw) return JSON.parse(raw)
  } catch {}
  return null
}

export function addAccount(account) {
  const accounts = loadAccounts()
  if (accounts.some(a => a.username === account.username)) {
    return { ok: false, error: 'Utilizador já existe' }
  }
  accounts.push(account)
  saveAccounts(accounts)
  return { ok: true }
}

export function removeAccount(id) {
  const accounts = loadAccounts().filter(a => a.id !== id)
  saveAccounts(accounts)
}

export function changePassword(id, oldPwd, newPwd) {
  const accounts = loadAccounts()
  const idx = accounts.findIndex(a => a.id === id)
  if (idx === -1) return { ok: false, error: 'Conta não encontrada' }
  if (accounts[idx].password !== oldPwd) return { ok: false, error: 'Palavra-passe atual incorreta' }
  accounts[idx].password = newPwd
  saveAccounts(accounts)
  return { ok: true }
}
