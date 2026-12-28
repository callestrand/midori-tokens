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
  "site.footer.email": "E-mail",
  "site.footer.phone": "Phone no.",
}

/** The words by id, from what Vandelay's website_texts() answered: the studio's, else the standard.
 *  @param {unknown} texts @returns {(id: string) => string} */
export function footerText(texts) {
  const own = /** @type {Record<string, unknown>} */ (texts && typeof texts === "object" ? texts : {})
  return (id) => {
    const v = own[id]
    return typeof v === "string" && v.trim() ? v : FOOTER_TEXTS[id] ?? ""
  }
}
