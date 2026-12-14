import { latency, read, write } from './db'

export function getSettingsSync() {
  return read('settings')
}

export async function getSettings() {
  await latency(150)
  return getSettingsSync()
}

export async function updateSettings(patch) {
  await latency(300)
  const next = { ...getSettingsSync(), ...patch }
  write('settings', next)
  return next
}
