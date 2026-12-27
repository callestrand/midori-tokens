// What the footer says about the studio, the same on every surface. The registered name (AB) and the org. no. are in the privacy
// notice, which every footer links to (e-commerce act 8 §).
export const WEBSITE_URL = "https://www.studiomidori.com"
export const PRIVACY_URL = `${WEBSITE_URL}/privacy`
export const COPYRIGHT = "(c) 2026 Studio Midori"
export const INFO_EMAIL = "info@studiomidori.com"
export const PHONE = "0739-85 53 53"
export const PHONE_HREF = "tel:+46739855353"

// The footer's words, changed in Vandelay (Public -> Website -> Menu and footer) under these ids, and what they say until then.
export const FOOTER_TEXTS = {
  "home.newsletter.heading": "Newsletter",
  "site.footer.newsletter": "Sign up to our newsletter and we will be in touch when we have something worth sharing.",
  "site.footerNewsletter.show": "on",
  "site.footer.email": "E-mail",
  "site.footer.phone": "Phone no.",
}
const CAN_BE_OFF = new Set(["site.footer.newsletter", "site.footerNewsletter.show"])

/** The words by id, from what Vandelay's website_texts() answered: the studio's, else the standard; "" is one it switched off.
 *  @param {unknown} texts @returns {(id: string) => string} */
export function footerText(texts) {
  const own = /** @type {Record<string, unknown>} */ (texts && typeof texts === "object" ? texts : {})
  return (id) => {
    const v = own[id]
    if (typeof v !== "string") return FOOTER_TEXTS[id] ?? ""
    return v.trim() ? v : CAN_BE_OFF.has(id) ? "" : FOOTER_TEXTS[id] ?? ""
  }
}
