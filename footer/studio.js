// What the footer says about the studio, the same on every surface. The registered name (AB) and the org. no. are in the privacy
// notice, which every footer links to (e-commerce act 8 §).
export const WEBSITE_URL = "https://www.studiomidori.com"
export const PRIVACY_URL = `${WEBSITE_URL}/privacy`
// Whose number it is, in brackets after it in the footer (2026-12-29).
export const PHONE_NAME = "Calle"
export const COPYRIGHT = "(c) 2026 Studio Midori"

// The studio's address and number: changed in Vandelay (Settings -> Company -> Contact details), which hands them out with the texts
// (website_texts()) under these two ids, and what every surface says until it has answered.
export const CONTACT_TEXTS = {
  "site.contact.email": "info@studiomidori.com",
  "site.contact.phone": "0739-85 53 53",
}
const EMAIL = /^[^\s@<>,;"()]+@[^\s@<>,;"()]+\.[^\s@<>,;"()]+$/
const NUMBER = /^\+?[\d\s()/-]{5,30}$/

/** A number as a link dials it: a Swedish one ("0739-85 53 53") with its country code. @param {string} phone */
export const phoneHref = (phone) => `tel:${phone.replace(/(?!^\+)\D/g, "").replace(/^0(?!0)/, "+46").replace(/^00/, "+")}`

/** The address and the number from what website_texts() answered; one that is not an address or a number is not used.
 *  @param {unknown} texts @returns {{ email: string, phone: string, phoneHref: string }} */
export function contactOf(texts) {
  const own = /** @type {Record<string, unknown>} */ (texts && typeof texts === "object" ? texts : {})
  const pick = (id, rule) => { const v = own[id]; return typeof v === "string" && rule.test(v.trim()) ? v.trim() : CONTACT_TEXTS[id] }
  const phone = pick("site.contact.phone", NUMBER)
  return { email: pick("site.contact.email", EMAIL), phone, phoneHref: phoneHref(phone) }
}

/** Whether a word may be the studio's address or its number. @param {string} v */
export const isContactEmail = (v) => EMAIL.test(v.trim())
/** @param {string} v */
export const isContactPhone = (v) => NUMBER.test(v.trim())

/** A text with {{studioEmail}} and {{studioPhone}} filled in, as in the studio's emails; in a tel: link the number as it is dialled.
 *  @param {string} text @param {{ email: string, phone: string, phoneHref: string }} contact */
export const withContact = (text, { email, phone, phoneHref: href }) =>
  text.replaceAll("{{studioEmail}}", email).replaceAll("tel:{{studioPhone}}", href).replaceAll("{{studioPhone}}", phone)

// The footer's words, changed in Vandelay (Public -> Website -> Menu and footer) under these ids, and what they say until then.
export const FOOTER_TEXTS = {
  "site.footer.email": "E-mail",
  "site.footer.phone": "Phone no.",
}

/** The footer's words by id, from what Vandelay's website_texts() answered: the studio's, else the standard.
 *  @param {unknown} texts @returns {(id: string) => string} */
export function footerText(texts) {
  const own = /** @type {Record<string, unknown>} */ (texts && typeof texts === "object" ? texts : {})
  return (id) => {
    const v = own[id]
    return typeof v === "string" && v.trim() ? v : FOOTER_TEXTS[id] ?? ""
  }
}
