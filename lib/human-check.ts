import { headers } from "next/headers"
import { checkBotId } from "botid/server"
import { verifyTurnstile } from "@/lib/turnstile"

/** A token must come from this site. A name covers its subdomains. */
const SITE_HOSTS = ["nexi-corp.com"]

/**
 * One check that every form handler runs before it saves or sends anything.
 *
 *  1. Vercel BotID, always. It needs no keys. The browser side is set up in
 *     `instrumentation-client.ts`.
 *  2. Cloudflare Turnstile, only once this site's keys are set. See
 *     `lib/turnstile.ts`.
 *
 * The hidden honeypot field in each form stays as a third layer.
 */
export type HumanCheck = { ok: true } | { ok: false; message: string }

type Options = {
  /** Names the form. Must match the `action` the Turnstile widget was rendered with. */
  action: string
  /** The Turnstile token: the `cf-turnstile-response` form field. */
  token?: unknown
  /** Pass false for requests that come from another site, which carry no BotID headers. */
  botId?: boolean
  /** Pass false for a form that shows no Turnstile widget. */
  turnstile?: boolean
  /** The sites a token may come from, when the form sits on another site. */
  hostnames?: string[]
  /** Where a blocked visitor can turn. Shown after the error. */
  help?: string
}

export async function verifyHuman(opts: Options): Promise<HumanCheck> {
  const help = opts.help ? ` ${opts.help}` : ""

  if (opts.botId !== false) {
    let isBot: boolean
    try {
      isBot = (await checkBotId()).isBot
    } catch {
      console.error(`[nexi] ${opts.action}: BotID could not be reached.`)
      return { ok: false, message: `The verification service is not responding. Please try again in a moment.${help}` }
    }
    if (isBot) {
      console.warn(`[nexi] ${opts.action}: blocked by BotID.`)
      return { ok: false, message: `We could not verify this submission. Please try again.${help}` }
    }
  }

  const secret = process.env.TURNSTILE_SECRET_KEY
  if (!secret || opts.turnstile === false) return { ok: true }

  const live = process.env.VERCEL_ENV === "production"
  const configured = (process.env.TURNSTILE_HOSTNAMES ?? "")
    .split(",")
    .map((h) => h.trim())
    .filter(Boolean)

  const result = await verifyTurnstile(opts.token, {
    secret,
    action: opts.action,
    hostnames: configured.length ? configured : live ? (opts.hostnames ?? SITE_HOSTS) : [],
    strict: live,
    remoteIp: await clientIp(),
  })
  if (result.ok) return { ok: true }

  console.warn(`[nexi] ${opts.action}: Turnstile ${result.reason}.`)
  if (result.reason === "unavailable") {
    return { ok: false, message: `The verification service is not responding. Please try again in a moment.${help}` }
  }
  if (result.reason === "missing") {
    return { ok: false, message: "Please complete the verification step above the button, then send again." }
  }
  return { ok: false, message: `We could not verify this submission. Please try again.${help}` }
}

/** The visitor's address as Vercel reports it. Used for rate limiting and passed to Turnstile. Never logged. */
export async function clientIp(): Promise<string | undefined> {
  const forwarded = (await headers()).get("x-forwarded-for")
  return forwarded?.split(",")[0]?.trim() || undefined
}
