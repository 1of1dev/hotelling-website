import { latency, read, write } from './db'
import { logActivity } from './notificationService'

export function getPackagesSync({ includeInactive = false } = {}) {
  const list = read('packages')
  return includeInactive ? list : list.filter((p) => p.active)
}

export async function getPackages(opts) {
  await latency()
  return getPackagesSync(opts)
}

export async function updatePackage(id, patch, actor = 'Admin') {
  await latency(300)
  const list = read('packages').map((p) => (p.id === id ? { ...p, ...patch } : p))
  write('packages', list)
  const pkg = list.find((p) => p.id === id)
  logActivity(actor, `Updated package “${pkg.name}”`)
  return pkg
}
