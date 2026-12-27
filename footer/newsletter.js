import { useState } from "react"

// The newsletter signup, the same on every surface: the website's two forms (its section and the footer), the fabric book and the client portal.
// Vandelay's /api/newsletter/subscribe is double opt-in: a successful call leaves the address *pending* and mails it a confirmation
// link, so success copy says "check your inbox", never "you're on the list". The request carries no credentials.
export const TIMEOUT_MS = 20_000 // a stalled connection says so, instead of "Sending..." for as long as the browser waits
export const GENERIC = "Something went wrong. Please try again."

// The first and last name are greeted by in every email the subscriber gets ("Dear Anna,").
// Vandelay requires a first name and accepts a name part only if it passes cleanNamePart() in its
// src/lib/subscriberName.js, answering 400 "first name required" / "invalid name" otherwise. This
// mirrors that rule so the visitor is told before a round trip. Keep the two in step: the website's tests/nameRule.test.js and
// Vandelay's tests/subscriberNameSharedCases.test.js hold the same case table.
const NAME_MAX = 50
const NAME_RE = /^[\p{L}\p{M}][\p{L}\p{M}' .\-’]*$/u
const DOMAIN_LIKE_RE = /\.[\p{L}\p{M}]/u
/** @param {string} v */
export function isValidName(v) {
  const s = (v || "").replace(/\s+/g, " ").trim()
  return !!s && s.length <= NAME_MAX && NAME_RE.test(s) && !DOMAIN_LIKE_RE.test(s)
}
export const NAME_MAX_LENGTH = NAME_MAX
export const NAME_ERROR = "Please enter your first and last name using letters only."

// GDPR art. 13: tell the visitor what is stored and why at the point of collection, under both
// forms. Vandelay's confirm page shows its own consent wording and records it on the subscriber.
export const CONSENT_NOTE = "By subscribing, you agree that we store your name and email to send you the newsletter."

/**
 * @param {{ firstName: string, lastName: string, email: string }} person
 * @param {string} source  Where the form sits, stored on the subscriber (e.g. "website-v2").
 * @param {string} vandelay  Vandelay's address, without a slash at its end; "" on Vandelay itself.
 * @returns {Promise<{ ok: true } | { ok: false, error: string }>}  `error` is safe to show.
 */
export async function subscribeToNewsletter({ firstName, lastName, email }, source, vandelay) {
  if (!isValidName(firstName) || !isValidName(lastName)) return { ok: false, error: NAME_ERROR }
  let res
  try {
    res = await fetch(`${vandelay}/api/newsletter/subscribe`, {
      method: "POST",
      signal: AbortSignal.timeout(TIMEOUT_MS),
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: email.trim(),
        metadata: { source, firstName: firstName.trim(), lastName: lastName.trim() },
      }),
    })
  } catch {
    return { ok: false, error: GENERIC }
  }
  const json = await res.json().catch(() => null)
  if (res.ok && json?.ok) return { ok: true }
  // Only the answers a visitor can act on get their own text; anything else is generic.
  if (res.status === 429) return { ok: false, error: "Too many attempts. Please wait a minute and try again." }
  if (res.status === 400 && (json?.error === "first name required" || json?.error === "invalid name")) return { ok: false, error: NAME_ERROR }
  if (res.status === 400) return { ok: false, error: "Please enter a valid email address." }
  return { ok: false, error: GENERIC }
}

const ATTRS = {
  firstName: { type: "text", placeholder: "First name", maxLength: NAME_MAX_LENGTH, autoComplete: "given-name" },
  lastName: { type: "text", placeholder: "Last name", maxLength: NAME_MAX_LENGTH, autoComplete: "family-name" },
  email: { type: "email", placeholder: "Your email", autoComplete: "email" },
}
export const NEWSLETTER_FIELDS = Object.keys(ATTRS)
// Double opt-in: never "you're on the list".
export const NEWSLETTER_SENT = "Check your inbox. We have sent you a confirmation link. You are on the list once you click it."

/** What a form does. `status` is idle, loading, success or error, and `error` is safe to show; `field(name)` is an input's attributes.
 * @param {(values: { firstName: string, lastName: string, email: string }) => Promise<{ ok: boolean, error?: string }>} subscribe */
export function useNewsletterForm(subscribe) {
  const [values, setValues] = useState({ firstName: "", lastName: "", email: "" })
  const [status, setStatus] = useState("idle")
  const [error, setError] = useState("")

  async function onSubmit(e) {
    e.preventDefault()
    if (status === "loading") return
    setStatus("loading")
    setError("")
    const res = await subscribe(values)
    setStatus(res.ok ? "success" : "error")
    if (!res.ok) setError(res.error || "")
  }

  const field = (name) => ({ ...ATTRS[name], name, required: true, value: values[name],
    onChange: (e) => { const { value } = e.target; setValues((v) => ({ ...v, [name]: value })) } })
  return { field, onSubmit, status, error }
}
