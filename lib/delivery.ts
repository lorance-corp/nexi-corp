/**
 * Preview deployments check a submission and then stop. Nothing is saved to the
 * CRM and nothing is emailed, so a form can be tried on a preview link safely.
 * Production delivers as normal.
 */
export const DRY_RUN = process.env.VERCEL_ENV === "preview"

export const DRY_RUN_NOTE = "Preview only: the form works, and nothing was sent."
