"use client"

import { useEffect, useRef } from "react"
import Script from "next/script"

const SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY

type TurnstileApi = {
  render: (el: HTMLElement, options: Record<string, unknown>) => string
  reset: (id?: string) => void
  remove: (id: string) => void
}

declare global {
  interface Window {
    turnstile?: TurnstileApi
  }
}

/**
 * Cloudflare Turnstile widget. Renders nothing until this site's key is set,
 * so every form works without it.
 *
 * Place it inside the <form>. It adds the hidden `cf-turnstile-response` field
 * that the server checks. A token can be used once, so pass the form's state
 * as `resetKey` to get a fresh one after a failed submit.
 */
export function TurnstileField({
  action,
  resetKey,
  theme = "dark",
}: {
  action: string
  resetKey?: unknown
  /** Match the band the form sits on. "auto" would follow the visitor's device, which these sites do not. */
  theme?: "dark" | "light"
}) {
  const box = useRef<HTMLDivElement>(null)
  const widget = useRef<string | null>(null)

  useEffect(() => {
    if (!SITE_KEY) return
    let cancelled = false

    const mount = () => {
      if (cancelled || widget.current || !box.current || !window.turnstile) return
      const reset = () => {
        if (widget.current) window.turnstile?.reset(widget.current)
      }
      // The full-width widget needs 300px. A phone-width form column is
      // narrower than that, so it gets the compact widget, which is 150px wide.
      const compact = box.current.clientWidth < 300
      box.current.style.minHeight = compact ? "140px" : "65px"
      widget.current = window.turnstile.render(box.current, {
        sitekey: SITE_KEY,
        action,
        theme,
        size: compact ? "compact" : "flexible",
        "expired-callback": reset,
        "timeout-callback": reset,
      })
    }

    mount()
    const timer = window.setInterval(() => {
      if (widget.current) window.clearInterval(timer)
      else mount()
    }, 250)

    return () => {
      cancelled = true
      window.clearInterval(timer)
      if (widget.current) {
        window.turnstile?.remove(widget.current)
        widget.current = null
      }
    }
  }, [action, theme])

  useEffect(() => {
    if (widget.current) window.turnstile?.reset(widget.current)
  }, [resetKey])

  if (!SITE_KEY) return null

  return (
    <>
      <Script
        src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
        strategy="afterInteractive"
      />
      <div ref={box} className="min-h-[65px]" />
    </>
  )
}
