/**
 * A best-effort limiter for form handlers. Counts live in this server
 * instance's memory, so it slows a burst from one address. It is not a hard
 * quota across instances.
 */
const hits = new Map<string, number[]>()

export function allow(key: string, limit: number, windowMs: number, now: number = Date.now()): boolean {
  const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs)
  if (recent.length >= limit) {
    hits.set(key, recent)
    return false
  }
  recent.push(now)
  hits.set(key, recent)

  if (hits.size > 5000) {
    for (const [k, times] of hits) {
      if (times.every((t) => now - t >= windowMs)) hits.delete(k)
    }
  }
  return true
}
