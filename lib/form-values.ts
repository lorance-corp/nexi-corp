/**
 * What a visitor typed into the named fields.
 *
 * React clears a form once its action has run. A server action returns these
 * values with an error, and the form shows them again through `defaultValue`,
 * so a failed submit does not lose the message the visitor wrote.
 */
export type FormValues = Record<string, string>

export function keepValues(formData: FormData, fields: readonly string[]): FormValues {
  const values: FormValues = {}
  for (const field of fields) {
    const value = formData.get(field)
    if (typeof value === "string") values[field] = value.slice(0, 5000)
  }
  return values
}
