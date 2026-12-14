const pkr = new Intl.NumberFormat('en-PK', { maximumFractionDigits: 0 })

/** PKR 18,000 */
export function formatPKR(amount) {
  return `PKR ${pkr.format(Math.round(Number(amount) || 0))}`
}

/** Compact PKR for charts: PKR 1.2M / PKR 340K */
export function formatPKRCompact(amount) {
  const n = Number(amount) || 0
  if (n >= 1_000_000) return `PKR ${(n / 1_000_000).toFixed(1)}M`
  if (n >= 1_000) return `PKR ${Math.round(n / 1_000)}K`
  return `PKR ${n}`
}

export function initials(name = '') {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('')
}

export function pluralize(count, singular, plural = `${singular}s`) {
  return `${count} ${count === 1 ? singular : plural}`
}

export function timeAgo(iso) {
  const diff = (Date.now() - new Date(iso).getTime()) / 1000
  if (diff < 60) return 'just now'
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`
  if (diff < 86400 * 7) return `${Math.floor(diff / 86400)}d ago`
  return new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
}
