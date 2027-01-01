# Agent log

Newest entry first. One entry per finished piece of work: what changed, where, and what is still open. This repository is public, so write nothing here that should not be published. No secrets and no personal data.

Template:

```
## YYYY-MM-DD - <agent> - `<branch>`
- What changed, by file or area.
- Open: what is unverified, blocked or waiting on Case.
```

## 2027-01-01 - Claude - `claude/forms-hardening`

- Branched from `codex/contact-botid` (Vercel BotID on the contact form, opened 2026-12-22), so this branch carries those four commits as well.
- `lib/hubspot.ts`: a form submission no longer overwrites an existing contact. Only empty fields are filled, and Lead Status is set on new contacts only. The helper reports what it did, including whether the inquiry text was saved, and `savedToCrm()` turns that into a yes or no for the caller. With a key that can write contacts but not read them, new contacts are still created and an existing contact receives the new inquiry and nothing else.
- `app/actions/contact.ts`: the form fails closed. If a submission reaches neither the inbox nor the CRM, the visitor sees an error with the address to email.
- Added `AGENTS.md`, `CLAUDE.md` and this log.
- Open: delivery depends on `HUBSPOT_ACCESS_TOKEN` and `RESEND_API_KEY` being set for this Vercel project. Not merged. Waiting on Case's review of the preview.
