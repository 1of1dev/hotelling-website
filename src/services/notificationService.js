import { latency, read, uid, write } from './db'

/** Which notifications a signed-in user can see. */
function visibleTo(user) {
  return (n) => {
    if (!user) return false
    if (user.role === 'customer') return n.audience === user.email
    if (n.audience === 'staff') return true
    return n.audience === user.role
  }
}

export async function getNotifications(user) {
  await latency(120)
  return read('notifications')
    .filter(visibleTo(user))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
}

/**
 * Records a notification. Nothing is actually sent — channel labels such as
 * "Email (simulated)" make that explicit in the UI.
 */
export function notify({ audience, type = 'system', title, message, channel = 'In-app' }) {
  const n = { id: uid('nt'), audience, type, title, message, channel, createdAt: new Date().toISOString(), read: false }
  write('notifications', [n, ...read('notifications')].slice(0, 200))
  return n
}

export async function markRead(id) {
  write('notifications', read('notifications').map((n) => (n.id === id ? { ...n, read: true } : n)))
}

export async function markAllRead(user) {
  const isMine = visibleTo(user)
  write('notifications', read('notifications').map((n) => (isMine(n) ? { ...n, read: true } : n)))
}

// ---------- Activity log (admin dashboard) ----------

export function logActivity(actor, action) {
  const entry = { id: uid('ac'), actor, action, createdAt: new Date().toISOString() }
  write('activity', [entry, ...read('activity')].slice(0, 200))
  return entry
}

export async function getActivity(limit = 20) {
  await latency(120)
  return read('activity')
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, limit)
}
