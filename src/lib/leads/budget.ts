/**
 * Budget choices on the contact form, shared by the form and the /api/contact route.
 *
 * "Not sure yet" is for people who have no fixed budget or find the listed prices too high.
 * Those leads are saved and alerted as a custom-quote request, so the owner can suggest a plan
 * that fits what they can spend. No dependencies: this file is imported by the tests directly.
 */

export const CUSTOM_BUDGET = 'Not sure yet'

/** What is stored in Supabase (contacts.budget) and shown in the lead alert for a "Not sure yet" lead. */
export const CUSTOM_BUDGET_LEAD_LABEL = 'Not sure yet (custom quote requested)'

export const BUDGETS = [
  'Under ₹25,000',
  '₹25,000–₹75,000',
  '₹75,000–₹2,00,000',
  '₹2,00,000–₹5,00,000',
  '₹5,00,000+',
  'International (USD)',
  CUSTOM_BUDGET,
] as const

/** Shown under the budget field when "Not sure yet" is picked. */
export const CUSTOM_BUDGET_HINT =
  "No problem. Tell us roughly what you can spend in the message below, and we'll suggest a custom plan that fits your budget."

/** True when the lead picked "Not sure yet" (also accepts the stored label). */
export function isCustomBudget(budget: string | null | undefined): boolean {
  return String(budget ?? '').trim().toLowerCase().startsWith('not sure')
}

/** The budget text to save and alert: "Not sure yet" becomes a clear custom-quote marker, anything else is unchanged. */
export function leadBudgetLabel(budget: string | null | undefined): string {
  const b = String(budget ?? '').trim()
  return isCustomBudget(b) ? CUSTOM_BUDGET_LEAD_LABEL : b
}
