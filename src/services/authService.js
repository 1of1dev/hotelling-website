/**
 * DEMO AUTHENTICATION — not real security.
 * Credentials live in localStorage in plain text so the prototype works offline.
 * Replace with a real auth endpoint (JWT/session) when a backend is added.
 */
import { latency, read, readRaw, uid, write, writeRaw } from './db'
import { upsertCustomer } from './customerService'
import { logActivity, notify } from './notificationService'

const SESSION_KEY = 'session'

function publicUser(user) {
  if (!user) return null
  // eslint-disable-next-line no-unused-vars
  const { password, ...rest } = user
  return rest
}

export function getSession() {
  const session = readRaw(SESSION_KEY)
  if (!session) return null
  const user = read('users').find((u) => u.id === session.userId)
  return publicUser(user)
}

export async function login(email, password) {
  await latency(500)
  const user = read('users').find((u) => u.email.toLowerCase() === email.trim().toLowerCase())
  if (!user || user.password !== password) throw new Error('Incorrect email or password.')
  writeRaw(SESSION_KEY, { userId: user.id, at: new Date().toISOString() })
  return publicUser(user)
}

/** Instant role switch for presentations (no password prompt). */
export async function loginAsDemo(email) {
  await latency(200)
  const user = read('users').find((u) => u.email === email)
  writeRaw(SESSION_KEY, { userId: user.id, at: new Date().toISOString() })
  return publicUser(user)
}

export async function register({ name, email, phone, password }) {
  await latency(600)
  const users = read('users')
  const normalized = email.trim().toLowerCase()
  if (users.some((u) => u.email.toLowerCase() === normalized)) throw new Error('An account with this email already exists.')
  const user = { id: uid('usr'), name: name.trim(), email: normalized, phone: phone.trim(), password, role: 'customer', origin: 'demo' }
  write('users', [...users, user])
  upsertCustomer(user)
  writeRaw(SESSION_KEY, { userId: user.id, at: new Date().toISOString() })
  notify({ audience: normalized, type: 'system', title: 'Welcome to Murree Hills', message: 'Your account is ready. Bookings made with this email appear in My Bookings.', channel: 'Email (simulated)' })
  logActivity(user.name, 'Registered a new customer account')
  return publicUser(user)
}

export function logout() {
  writeRaw(SESSION_KEY, null)
}

export async function updateProfile(id, patch) {
  await latency(400)
  const users = read('users').map((u) => (u.id === id ? { ...u, ...patch } : u))
  write('users', users)
  const user = users.find((u) => u.id === id)
  // keep the customer directory in step
  write('customers', read('customers').map((c) => (c.email === user.email ? { ...c, name: user.name, phone: user.phone, city: user.city || c.city } : c)))
  return publicUser(user)
}
