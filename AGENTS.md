# AGENTS.md

Shared rules for any AI agent (Claude, ChatGPT or Codex, others) working in this repository. Read this before changing anything. `CLAUDE.md` points here, so every agent works from one set of rules.

This repository is public. Keep internal business details, CRM specifics and anything confidential out of this file, out of commit messages and out of `docs/agent-log.md`.

## This repository

| | |
|---|---|
| Site | www.nexi-corp.com |
| Stack | Next.js 16 (App Router), React 19, Tailwind CSS v4, pnpm |
| Hosting | Vercel project `nexi-corp`, built from this GitHub repository |
| Production branch | `main` |

It is one of five repositories that follow these rules:

| Site | Repository | Stack |
|---|---|---|
| nexi-corp.com | `lorance-corp/nexi-corp` | Next.js |
| nexibiotech.com | `lorance-corp/NEXI-Biotech-Inc` | Next.js |
| flbiotech.org | `lorance-corp/florida-biotech-exchange` | Next.js |
| flbioxchange.com | `lorance-corp/florida-bioxchange` | Vite + React |
| bioonthebay.com and bioonthebeach.org | `lorance-corp/bio-on-the-bay` | Vite + React |

## How changes ship

1. GitHub is the source of truth. Vercel builds every push: a branch gets a preview URL, `main` goes to production.
2. Never deploy around GitHub. No Vercel CLI or API deploys, and no publishing from Lovable or v0 to `main`. A site that differs from its repository cannot be edited safely by the next agent.
3. Work on your own branch, named for the agent and the change: `claude/<topic>`, `codex/<topic>`. One agent per branch. Do not push to a branch another agent opened. To build on it, branch from it.
4. Do not merge to `main`. Case Lorance approves every production change. Give him the preview URL and the compare link, and say plainly what changed and what is untested.
5. Before you start, look for open branches that touch the same files (`git branch -r`, then `git log main..origin/<branch> --stat`). If your work overlaps one, say so in your handoff.
6. Keep commits small and named `Area: what changed`. No force-pushes to a branch someone else may have pulled.
7. When a piece of work is finished, add an entry to `docs/agent-log.md`.

## Content rules

These come from the site owner and apply to every line of copy, alt text and metadata.

- Do not invent facts. No made-up numbers, dates, partners, customers, quotes, attendance figures or credentials. If a fact is missing, leave the element out and list it as an open item. An empty section is better than a filled one.
- Name another organization as a partner, sponsor or affiliate only with Case's clearance. Credit other people's work to them.
- Do not rewrite positioning, headlines or page structure unless Case asked for that change. A critique is a list of proposals until he approves an item.
- Style: US English. Hyphens, never em dashes. Write NEXI in capitals. No "not X but Y" reframes, including the "rather than" and "instead of" versions. No superlatives or "first" claims unless Case supplied the exact wording.
- Imagery: use only images Case supplied or approved for that placement. Do not generate, draw or swap artwork on your own initiative. No text or numbers baked into artwork.

## Forms and signups

Every form on these sites follows the same contract.

- Fail closed. If a submission cannot be delivered (no CRM record and no notification email), show the visitor an error with an address to email. Never show a success message for a submission that went nowhere.
- Check for humans on the server. Every handler calls `verifyHuman()` from `lib/human-check.ts` before any write. It always runs Vercel BotID, whose browser half is `instrumentation-client.ts`. It also runs Cloudflare Turnstile once the site's keys are set (`lib/turnstile.ts`, with the widget in `components/turnstile-field.tsx`). Keep the hidden honeypot field as a third layer. Forms post with `fetch` or a server action, never a plain HTML form post.
- Preview deployments do not deliver. After the checks, a handler stops when `DRY_RUN` from `lib/delivery.ts` is true and says so on screen, so forms can be tried on a preview link safely.
- A public form must not change a CRM record someone has already worked on. Use the helper in `lib/hubspot.ts`: a new email creates a contact, and an existing contact only has its empty fields filled. Lead Status, lifecycle stage, names and company are never overwritten. Use `savedToCrm()` from the same file to decide whether a submission was delivered.
- Standard HubSpot properties only. Do not write a custom property from a form handler, and do not create CRM properties, lists or settings without Case's approval.
- One roster. Community and event signups from every site belong to one contact base, with the programs each person chose. Do not start a second list or a second signup backend.
- Secrets live in Vercel environment variables (`HUBSPOT_ACCESS_TOKEN`, `RESEND_API_KEY`, `TURNSTILE_SECRET_KEY`). Never put a key, token or access code in code, a commit, a log, this file or a chat. If a key is missing the form fails closed, and Case adds the key in Vercel.
- Keep personal data out of logs and URLs.
- Events are on Luma. Link to the calendar, which stays current, and not to a single event: in-person events at https://luma.com/bioonthebay, virtual sessions at https://luma.com/flbioxchange.

## Before you hand off

- `pnpm install --frozen-lockfile`, then `npx tsc --noEmit` passes.
- The Vercel preview for your branch is Ready and you opened it at 1440px and 390px wide: no horizontal scroll, forms behave, no console errors. In a sandbox that cannot reach Google Fonts, `pnpm build` fails on `next/font/google`, so the Vercel preview build is the check.
- Internal links resolve.
- Anything you could not verify is listed in your handoff note.

## Specific to this site

- Contact form: `components/contact-form.tsx` posts to the server action in `app/actions/contact.ts`.
- `lib/site.ts` holds the site name, URLs and contact address. `lib/capabilities.ts` is the single source for the four pillars. `lib/portfolio.ts` holds the ecosystem links used by the footer and the Network page.
- One palette: `:root` in `app/globals.css`. Do not add a `.dark` block or a `prefers-color-scheme` override. The starter's version of those turned the site grey for every visitor whose device is in dark mode.
- Leave image optimization on and TypeScript build errors fatal in `next.config.mjs`.
- Unused artwork is parked in `assets-archive/`, which is kept in git and not deployed.
- v0 pushes to its own `v0/...` branch. Check for new v0 commits before touching `main`.
