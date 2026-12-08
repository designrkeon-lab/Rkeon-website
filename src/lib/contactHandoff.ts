// Hand-off from Minerva to the Contact page: what to prefill, held until the page has mounted.
// Pure (no React) so it can be unit tested from server/test.

export type HandoffInfo = { category: string; reason: string }
export type ContactPrefill = { category: string; inquiryType: string; message: string }

const MEDICAL = 'Medical & Prescribing Information'
const GENERAL = 'General Corporate Inquiry'

/** Inquiry type (an option of the Contact form) for each Minerva handoff category. */
export const INQUIRY_TYPES: Record<string, string> = {
  urgent: MEDICAL,
  medical: MEDICAL,
  feedback: 'Pharmacovigilance / Quality Feedback',
  trade: 'Trade & Stockist Partnership',
  product: GENERAL,
  order: GENERAL,
  unanswered: GENERAL,
  requested_human: GENERAL,
}

let pending: ContactPrefill | null = null

/** Remember what the Contact page should show. Without a handoff the form keeps its own defaults. */
export function setContactHandoff(h?: HandoffInfo | null) {
  pending = h
    ? { category: h.category, inquiryType: INQUIRY_TYPES[h.category] ?? GENERAL, message: String(h.reason ?? '').slice(0, 500) }
    : null
}

export const peekContactHandoff = () => pending

export function clearContactHandoff() {
  pending = null
}
