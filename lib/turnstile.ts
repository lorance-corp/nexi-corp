/**
 * Cloudflare Turnstile, server side.
 *
 * Off until this site's keys are set in Vercel:
 *  - NEXT_PUBLIC_TURNSTILE_SITE_KEY shows the widget in the forms.
 *  - TURNSTILE_SECRET_KEY makes the server require and verify its token.
 *  - TURNSTILE_HOSTNAMES (optional, comma-separated) overrides which sites a
 *    token may come from. Production checks this site's own name without it.
 *    Previews skip the check, because Cloudflare's test keys always answer
 *    with "example.com".
 * Set the site key first and the secret second, or forms reject everyone.
 */
const SITEVERIFY = "https://challenges.cloudflare.com/turnstile/v0/siteverify"
const TIMEOUT_MS = 6000

export type TurnstileResult =
  | { ok: true }
  | { ok: false; reason: "missing" | "rejected" | "wrong-site" | "unavailable"; codes?: string[] }

export type TurnstileOptions = {
  secret: string
  /** The action the widget was rendered with, for example "contact". */
  action?: string
  /** Hostnames a token may come from. A name covers its subdomains. Empty means any. */
  hostnames?: string[]
  /** Refuse a reply that leaves out the action or the hostname. On in production. */
  strict?: boolean
  remoteIp?: string
  fetchImpl?: typeof fetch
}

type SiteverifyReply = {
  success?: boolean
  hostname?: string
  action?: string
  "error-codes"?: string[]
}

/**
 * Verifies one token with Cloudflare. A token that is missing, expired, used
 * before, or issued for another form or site is refused. If Cloudflare cannot
 * be reached the result is "unavailable", so the caller can tell the visitor to
 * try again instead of dropping the submission silently.
 */
export async function verifyTurnstile(token: unknown, opts: TurnstileOptions): Promise<TurnstileResult> {
  if (typeof token !== "string" || token.trim() === "" || token.length > 2048) {
    return { ok: false, reason: "missing" }
  }

  const body = new URLSearchParams({ secret: opts.secret, response: token })
  if (opts.remoteIp) body.set("remoteip", opts.remoteIp)

  let reply: SiteverifyReply
  try {
    const res = await (opts.fetchImpl ?? fetch)(SITEVERIFY, {
      method: "POST",
      body,
      signal: AbortSignal.timeout(TIMEOUT_MS),
    })
    if (!res.ok) return { ok: false, reason: "unavailable" }
    reply = (await res.json()) as SiteverifyReply
  } catch {
    return { ok: false, reason: "unavailable" }
  }

  if (!reply.success) return { ok: false, reason: "rejected", codes: reply["error-codes"] ?? [] }
  if (opts.action) {
    if (!reply.action ? opts.strict : reply.action !== opts.action) return { ok: false, reason: "wrong-site" }
  }
  if (opts.hostnames?.length) {
    if (!reply.hostname ? opts.strict : !hostAllowed(reply.hostname, opts.hostnames)) {
      return { ok: false, reason: "wrong-site" }
    }
  }
  return { ok: true }
}

function hostAllowed(hostname: string, allowed: string[]): boolean {
  const host = hostname.toLowerCase()
  return allowed.some((entry) => {
    const name = entry.toLowerCase()
    return host === name || host.endsWith(`.${name}`)
  })
}
