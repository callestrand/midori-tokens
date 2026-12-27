import { test } from "node:test"
import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { footerText, FOOTER_TEXTS } from "../footer/studio.js"
import { pieces } from "../footer/links.js"

const read = f => readFileSync(new URL("../" + f, import.meta.url), "utf8")
const css = read("footer/footer.css"), parts = read("parts/parts.css")

test("footer.css has no raw hex, and every variable it reads is defined", () => {
  assert.deepEqual(css.match(/#[0-9a-fA-F]{3,8}\b/g) || [], [])
  const defined = new Set([...(read("tokens.css") + parts + css).matchAll(/(--[A-Za-z0-9_\\.-]+)\s*:/g)].map(m => m[1].replace(/\\/g, "")))
  const used = [...css.matchAll(/var\((--[A-Za-z0-9_\\.-]+)(,?)/g)].filter(m => !m[2]).map(m => m[1].replace(/\\/g, ""))
  assert.ok(used.length > 15)
  assert.deepEqual([...new Set(used)].filter(n => !defined.has(n)), [])
})

test("the footer is yellow only behind the logo, and on words under the pointer", () => {
  const yellow = css.split("\n").filter(l => /--brand|--sun-/.test(l.replace(/:hover\{color:var\(--sun-300\)\}/, "")))
  assert.equal(yellow.length, 1)
  assert.match(yellow[0], /\.sm-footer__logo\{/)
})

test("the fields and SUBSCRIBE are the system's, not the footer's own", () => {
  const jsx = read("footer/Footer.jsx")
  assert.match(jsx, /<label key=\{name\} className="sm-line">/)
  assert.match(jsx, /className="sm-cta sm-footer__news-submit"/)
  assert.doesNotMatch(css, /border-bottom|text-transform:uppercase|::placeholder/)
})

test("every class the footer draws has a rule", () => {
  const drawn = new Set([...read("footer/Footer.jsx").matchAll(/className="([^"]+)"/g)].flatMap(m => m[1].split(" ")).filter(c => c.startsWith("sm-footer")))
  assert.ok(drawn.size > 10)
  assert.deepEqual([...drawn].filter(c => !(css + read("bundle.css")).includes("." + c)), [])
})

test("the words are the studio's, else the standard; only the newsletter can be switched off", () => {
  const t = footerText({ "site.footer.email": "Mail", "site.footer.phone": " ", "site.footerNewsletter.show": "", "site.footer.newsletter": 3 })
  assert.equal(t("site.footer.email"), "Mail")
  assert.equal(t("site.footer.phone"), FOOTER_TEXTS["site.footer.phone"])
  assert.equal(t("site.footerNewsletter.show"), "")
  assert.equal(t("site.footer.newsletter"), FOOTER_TEXTS["site.footer.newsletter"])
  for (const wrong of [null, undefined, "x"]) assert.equal(footerText(wrong)("site.footerNewsletter.show"), "on")
})

test("a link in the words goes only where a link may", () => {
  assert.deepEqual(pieces("See [us](/about-us) or [x](javascript:1)"), [{ text: "See " }, { text: "us", href: "/about-us" }, { text: " or [x](javascript:1)" }])
  assert.deepEqual(pieces("[a](//evil.test)"), [{ text: "[a](//evil.test)" }])
})

test("the focus ring is linen through --focus, so a page with a rule of its own (the client portal) draws it linen too", () => {
  assert.match(css, /\.sm-footer\{--focus:var\(--linen-100\)\}/)
  assert.match(css, /\.sm-footer :focus-visible\{outline:2px solid var\(--focus\)/)
})
