"use server"


import { site } from "@/lib/site"
import { savedToCrm, syncContactToHubspot } from "@/lib/hubspot"
import { verifyHuman } from "@/lib/human-check"
import { DRY_RUN, DRY_RUN_NOTE } from "@/lib/delivery"
import { keepValues, type FormValues } from "@/lib/form-values"

export type ContactState = {
  status: "idle" | "success" | "error"
  message: string
  /** Sent back with an error so the form can show the visitor's entries again. */
  values?: FormValues
}

const INTEREST_LABELS: Record<string, string> = {
  "sponsor-study": "I need studies run (sponsor / biotech)",
  "provider-dealflow": "I provide services and want deal flow",
  consulting: "Consulting network",
  investment: "Investment / diligence",
  partnership: "Portfolio partnership",
  general: "General inquiry",
}

export async function sendContact(_prev: ContactState, formData: FormData): Promise<ContactState> {
  const result = await handleContact(formData)
  return result.status === "error" ? { ...result, values: keepValues(formData, CONTACT_FIELDS) } : result
}

const CONTACT_FIELDS = ["name", "email", "organization", "interest", "message"] as const

async function handleContact(formData: FormData): Promise<ContactState> {
  const name = String(formData.get("name") ?? "").trim()
  const email = String(formData.get("email") ?? "").trim().toLowerCase()
  const organization = String(formData.get("organization") ?? "").trim()
  const interest = String(formData.get("interest") ?? "").trim()
  const message = String(formData.get("message") ?? "").trim()
  // Honeypot — bots fill this, humans never see it.
  const honeypot = String(formData.get("company_website") ?? "").trim()

  if (honeypot) {
    return { status: "error", message: "Something went wrong. Please try again." }
  }
  if (!name || !email) {
    return { status: "error", message: "Please provide your name and email." }
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { status: "error", message: "Please enter a valid email address." }
  }

  // Human check before anything is saved or sent. See lib/human-check.ts.
  const human = await verifyHuman({
    action: "contact",
    token: formData.get("cf-turnstile-response"),
    help: `Or email ${site.email}.`,
  })
  if (!human.ok) return { status: "error", message: human.message }

  if (DRY_RUN) return { status: "success", message: DRY_RUN_NOTE }

  const interestLabel = INTEREST_LABELS[interest] ?? interest ?? "General inquiry"

  // Email notification via Resend (no-op until RESEND_API_KEY is set).
  let emailed = false
  if (process.env.RESEND_API_KEY) {
    try {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: "NEXI Corp Website <onboarding@resend.dev>",
          to: [site.email],
          subject: `[NEXI Corp] ${name}${organization ? ` · ${organization}` : ""}`,
          text: [
            "New inquiry from nexi-corp.com:",
            "",
            `Name: ${name}`,
            `Email: ${email}`,
            organization ? `Organization: ${organization}` : null,
            `Interest: ${interestLabel}`,
            "",
            "Message:",
            message || "(none)",
          ]
            .filter((l) => l !== null)
            .join("\n"),
        }),
      })
      if (res.ok) {
        emailed = true
      } else {
        console.log("[nexi] Resend send failed:", res.status, await res.text().catch(() => ""))
      }
    } catch (err) {
      console.log("[nexi] Resend error:", err)
    }
  } else {
    console.log("[nexi] RESEND_API_KEY not set; inquiry not emailed.")
  }

  // Existing contacts keep the Lead Status they already have; see lib/hubspot.ts.
  const saved = await syncContactToHubspot({
    email,
    fullName: name,
    company: organization || undefined,
    message:
      ["Source: NEXI Corp website", `Interest: ${interestLabel}`, message].filter(Boolean).join(" — ") || undefined,
    extra: { hs_lead_status: "NEW" },
  })

  // Fail closed: an inquiry that reached neither the inbox nor the CRM is not
  // "received", so the visitor is told to email instead of being thanked.
  if (!emailed && !savedToCrm(saved)) {
    console.error("[nexi] Inquiry not delivered: no notification email was sent and no CRM record was written.")
    return {
      status: "error",
      message: `This form is not connected right now. Please email ${site.email} and we will reply directly.`,
    }
  }

  return {
    status: "success",
    message: "Inquiry received. We review everything personally and respond directly, usually within one business day.",
  }
}
