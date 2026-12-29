import { test } from "node:test"
import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { contactOf, CONTACT_TEXTS, footerText, FOOTER_TEXTS, phoneHref, withContact } from "../footer/studio.js"
import { pieces } from "../footer/links.js"

const read = f => readFileSync(new URL("../" + f, import.meta.url), "utf8")
const css = read("footer/footer.css"), parts = read("parts/parts.css")

test("footer.css has no raw hex, and every variable it reads is defined", () => {
  assert.deepEqual(css.match(/#[0-9a-fA-F]{3,8}\b/g) || [], [])
  const defined = new Set([...(read("tokens.css") + parts + css).matchAll(/(--[A-Za-z0-9_\\.-]+)\s*:/g)].map(m => m[1].replace(/\\/g, "")))
  const used = [...css.matchAll(/var\((--[A-Za-z0-9_\\.-]+)(,?)/g)].filter(m => !m[2]).map(m => m[1].replace(/\\/g, ""))
  assert.ok(used.length > 10)
  assert.deepEqual([...new Set(used)].filter(n => !defined.has(n)), [])
})

test("the footer is yellow only on words under the pointer: the logo's own yellow is its panel, no band behind it", () => {
  assert.deepEqual(css.split("\n").filter(l => /--brand|--sun-/.test(l.replace(/:hover\{color:var\(--sun-300\)\}/, ""))), [])
})

test("the newsletter is only where the surface hands it `subscribe`, its fields and SUBSCRIBE the system's", () => {
  const jsx = read("footer/Footer.jsx")
  assert.match(jsx, /\{subscribe && text\("home\.newsletter\.show"\) && <Newsletter /)
  assert.match(jsx, /<label key=\{name\} className="sm-line">/)
  assert.match(jsx, /className="sm-cta sm-footer__news-submit"/)
  assert.doesNotMatch(css, /border-bottom|text-transform:uppercase|::placeholder/)
})

test("on a phone the logo is centred, the contact under it and the newsletter under the contact", () => {
  const jsx = read("footer/Footer.jsx")
  const at = ['className="sm-footer__logo"', 'className="sm-footer__contact"', "<Newsletter "].map(s => jsx.indexOf(s))
  assert.ok(at[0] > 0 && at[0] < at[1] && at[1] < at[2], "the order in Footer.jsx is the order on a phone")
  assert.match(css.slice(css.indexOf("@media (max-width:1023px)")), /\.sm-footer__logo\{justify-self:center\}/)
})

test("every class the footer draws has a rule", () => {
  const drawn = new Set([...read("footer/Footer.jsx").matchAll(/className="([^"]+)"/g)].flatMap(m => m[1].split(" ")).filter(c => c.startsWith("sm-footer")))
  assert.ok(drawn.size > 10)
  assert.deepEqual([...drawn].filter(c => !(css + read("bundle.css")).includes("." + c)), [])
})

test("the words are the studio's, else the standard", () => {
  const t = footerText({ "site.footer.email": "Mail", "site.footer.phone": " " })
  assert.equal(t("site.footer.email"), "Mail")
  assert.equal(t("site.footer.phone"), FOOTER_TEXTS["site.footer.phone"])
  for (const wrong of [null, undefined, "x"]) assert.equal(footerText(wrong)("site.footer.email"), FOOTER_TEXTS["site.footer.email"])
})

test("a link in the words goes only where a link may", () => {
  assert.deepEqual(pieces("See [us](/about-us) or [x](javascript:1)"), [{ text: "See " }, { text: "us", href: "/about-us" }, { text: " or [x](javascript:1)" }])
  assert.deepEqual(pieces("[a](//evil.test)"), [{ text: "[a](//evil.test)" }])
})

test("the focus ring is linen through --focus, so a page with a rule of its own (the client portal) draws it linen too", () => {
  assert.match(css, /\.sm-footer\{[^}]*--focus:var\(--linen-100\)\}/)
  assert.match(css, /\.sm-footer :focus-visible\{outline:2px solid var\(--focus\)/)
})

test("the address and the number are the studio's, else the standard, and never something that is neither", () => {
  assert.deepEqual(contactOf({ "site.contact.email": " post@studio.test ", "site.contact.phone": "08-123 45 67" }),
    { email: "post@studio.test", phone: "08-123 45 67", phoneHref: "tel:+4681234567" })
  const standard = { email: CONTACT_TEXTS["site.contact.email"], phone: CONTACT_TEXTS["site.contact.phone"], phoneHref: "tel:+46739855353" }
  for (const wrong of [null, "x", {}, { "site.contact.email": "", "site.contact.phone": "" }, { "site.contact.email": "a@b.se?bcc=x@y.se, z", "site.contact.phone": "call us" }]) assert.deepEqual(contactOf(wrong), standard)
  assert.equal(phoneHref("+46 (0)739-85 53 53".replace("(0)", "")), "tel:+46739855353")
  assert.equal(phoneHref("0046 739 855353"), "tel:+46739855353")
})

test("{{studioEmail}} and {{studioPhone}} are filled in, also inside a link", () => {
  assert.equal(withContact("[mail](mailto:{{studioEmail}}?subject=x) [{{studioPhone}}](tel:{{studioPhone}}) {{other}}", { email: "a@b.se", phone: "08-1", phoneHref: "tel:+4681" }),
    "[mail](mailto:a@b.se?subject=x) [08-1](tel:+4681) {{other}}")
})
