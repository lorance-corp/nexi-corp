/**
 * Saves a form submission to HubSpot as a contact, without overwriting what
 * the CRM already holds.
 *
 * The CRM is the source of truth, so a public form must never be able to
 * change a record someone has already worked on:
 *
 *  - New email: the contact is created with every property passed in.
 *  - Existing email: only EMPTY properties are filled. A Lead Status, a
 *    lifecycle stage, a name or a company that is already set is left alone.
 *  - `message` is the one exception. By default the newest inquiry replaces
 *    it, and HubSpot keeps the earlier text in the property history. Pass
 *    `messageMode: "if-blank"` to leave an existing message untouched.
 *
 * The result says whether the submission's own text ended up on the contact
 * (`messageSaved`), so a caller can fail closed with `savedToCrm()`.
 *
 * Goes live as soon as `HUBSPOT_ACCESS_TOKEN` (a HubSpot service key) is set
 * in the environment. Without it the call reports "skipped", so the caller can
 * tell whether the submission was delivered some other way.
 *
 * The key needs `crm.objects.contacts.read` and `crm.objects.contacts.write`.
 * With write access only, new contacts are still created, and an existing
 * contact receives the new message and nothing else.
 *
 * Only standard HubSpot properties belong here. Do not add custom properties
 * from a form handler: a property the portal does not have is rejected and the
 * whole write fails.
 */
const CONTACTS_API = "https://api.hubapi.com/crm/v3/objects/contacts"
const TIMEOUT_MS = 8000

export type HubspotContact = {
  email: string
  firstName?: string
  lastName?: string
  fullName?: string
  company?: string
  jobtitle?: string
  /** Text for the "message" property, for example the inquiry a visitor typed. */
  message?: string
  /** What to do with `message` on a contact that already exists. Defaults to "replace". */
  messageMode?: "replace" | "if-blank"
  /** Other standard properties. Set on create; on an existing contact they only fill empty fields. */
  extra?: Record<string, string>
}

export type HubspotSyncResult =
  | {
      status: "created" | "updated" | "unchanged"
      id: string
      /** True when this submission's message is on the contact, or there was no message to save. */
      messageSaved: boolean
    }
  | { status: "skipped"; reason: "no-token" | "internal-address" }
  | { status: "failed"; reason: string }

type ExistingContact = { id: string; properties: Record<string, string | null | undefined> }

/** The key is not allowed to read contacts (or is not valid at all). */
class LookupDenied extends Error {}

export async function syncContactToHubspot(contact: HubspotContact): Promise<HubspotSyncResult> {
  const token = process.env.HUBSPOT_ACCESS_TOKEN
  if (!token) {
    console.log("[nexi] HUBSPOT_ACCESS_TOKEN not set; skipping HubSpot sync.")
    return { status: "skipped", reason: "no-token" }
  }

  const email = contact.email.trim().toLowerCase()

  // Internal addresses never get logged as leads.
  if (email.endsWith("@nexibiotech.com")) {
    console.log("[nexi] Internal nexibiotech.com address; skipping HubSpot sync.")
    return { status: "skipped", reason: "internal-address" }
  }

  const properties = buildProperties(contact, email)
  const messageMode = contact.messageMode ?? "replace"

  try {
    let canRead = true
    let existing: ExistingContact | null = null
    try {
      existing = await findByEmail(token, email, Object.keys(properties))
    } catch (err) {
      if (!(err instanceof LookupDenied)) throw err
      canRead = false
      console.error(
        "[nexi] The HubSpot key cannot read contacts (it needs crm.objects.contacts.read). " +
          "New contacts are still created; an existing contact only receives the new message.",
      )
    }
    if (existing) return await fillBlanks(token, existing, properties, messageMode)

    const created = await call(token, CONTACTS_API, "POST", { properties })

    // 409 = the contact already exists.
    if (created.status === 409) {
      if (!canRead) return await writeMessageOnly(token, email, properties, messageMode, await safeText(created))

      // Another request created it between the lookup and the create.
      const raced = await findByEmail(token, email, Object.keys(properties))
      if (raced) return await fillBlanks(token, raced, properties, messageMode)
    }

    if (!created.ok) {
      console.log("[nexi] HubSpot create failed:", created.status, await safeText(created))
      return { status: "failed", reason: `create returned ${created.status}` }
    }

    const body = (await created.json()) as { id?: string | number }
    return { status: "created", id: String(body.id ?? ""), messageSaved: true }
  } catch (err) {
    console.log("[nexi] HubSpot sync error:", err)
    return { status: "failed", reason: err instanceof Error ? err.message : "request error" }
  }
}

/**
 * Works out which properties may be written to a contact that already exists.
 * Exported so the rule can be tested on its own.
 */
export function planContactUpdate(
  current: Record<string, string | null | undefined>,
  incoming: Record<string, string>,
  messageMode: "replace" | "if-blank" = "replace",
): Record<string, string> {
  const patch: Record<string, string> = {}

  for (const [key, value] of Object.entries(incoming)) {
    if (key === "email") continue

    const held = current[key]
    const isBlank = held === null || held === undefined || String(held).trim() === ""

    if (key === "message" && messageMode === "replace") {
      if (held !== value) patch[key] = value
      continue
    }

    if (isBlank) patch[key] = value
  }

  return patch
}

function buildProperties(contact: HubspotContact, email: string): Record<string, string> {
  // Derive first/last name if only a full name was provided.
  let firstName = contact.firstName
  let lastName = contact.lastName
  if (!firstName && !lastName && contact.fullName) {
    const parts = contact.fullName.trim().split(/\s+/)
    firstName = parts.shift() ?? ""
    lastName = parts.join(" ")
  }

  return {
    email,
    ...(firstName ? { firstname: firstName } : {}),
    ...(lastName ? { lastname: lastName } : {}),
    ...(contact.company ? { company: contact.company } : {}),
    ...(contact.jobtitle ? { jobtitle: contact.jobtitle } : {}),
    ...(contact.message ? { message: contact.message } : {}),
    ...(contact.extra ?? {}),
  }
}

async function findByEmail(token: string, email: string, propertyNames: string[]): Promise<ExistingContact | null> {
  const query = new URLSearchParams({ idProperty: "email", properties: propertyNames.join(",") })
  const res = await call(token, `${CONTACTS_API}/${encodeURIComponent(email)}?${query}`, "GET")

  if (res.status === 404) return null
  if (res.status === 401 || res.status === 403) throw new LookupDenied(`lookup returned ${res.status}`)
  if (!res.ok) throw new Error(`lookup returned ${res.status}`)

  const body = (await res.json()) as { id: string | number; properties?: ExistingContact["properties"] }
  return { id: String(body.id), properties: body.properties ?? {} }
}

async function fillBlanks(
  token: string,
  existing: ExistingContact,
  properties: Record<string, string>,
  messageMode: "replace" | "if-blank",
): Promise<HubspotSyncResult> {
  const patch = planContactUpdate(existing.properties, properties, messageMode)
  const messageSaved =
    !properties.message || patch.message !== undefined || existing.properties.message === properties.message

  if (Object.keys(patch).length === 0) return { status: "unchanged", id: existing.id, messageSaved }

  const res = await call(token, `${CONTACTS_API}/${existing.id}`, "PATCH", { properties: patch })
  if (!res.ok) {
    console.log("[nexi] HubSpot update failed:", res.status, await safeText(res))
    return { status: "failed", reason: `update returned ${res.status}` }
  }
  return { status: "updated", id: existing.id, messageSaved }
}

/**
 * For a key that can write contacts but not read them. Which fields are empty
 * is unknown, so nothing is filled in. The message is the only property a
 * resubmission may replace, so in "replace" mode it is the only thing written.
 */
async function writeMessageOnly(
  token: string,
  email: string,
  properties: Record<string, string>,
  messageMode: "replace" | "if-blank",
  conflictBody: string,
): Promise<HubspotSyncResult> {
  const id = /Existing ID:\s*(\d+)/.exec(conflictBody)?.[1] ?? ""

  if (!properties.message) return { status: "unchanged", id, messageSaved: true }
  if (messageMode === "if-blank") return { status: "unchanged", id, messageSaved: false }

  const res = await call(token, `${CONTACTS_API}/${encodeURIComponent(email)}?idProperty=email`, "PATCH", {
    properties: { message: properties.message },
  })
  if (!res.ok) {
    console.log("[nexi] HubSpot update failed:", res.status, await safeText(res))
    return { status: "failed", reason: `update returned ${res.status}` }
  }
  return { status: "updated", id, messageSaved: true }
}

function call(token: string, url: string, method: "GET" | "POST" | "PATCH", body?: unknown): Promise<Response> {
  return fetch(url, {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      ...(body === undefined ? {} : { "Content-Type": "application/json" }),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  })
}

async function safeText(res: Response): Promise<string> {
  try {
    return await res.text()
  } catch {
    return "<no body>"
  }
}

/**
 * True when the submission is on a CRM contact: the contact exists and this
 * submission's message is on it (or there was no message to save). A contact
 * that exists but did not take the message does not count, so the caller fails
 * closed unless the notification email went out.
 */
export function savedToCrm(result: HubspotSyncResult): boolean {
  if (result.status === "skipped" || result.status === "failed") return false
  return result.messageSaved
}
