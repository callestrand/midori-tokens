import { test } from "node:test"
import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { fileURLToPath } from "node:url"
import { dirname, join } from "node:path"
import { generate } from "../scripts/build.mjs"

const root = join(dirname(fileURLToPath(import.meta.url)), "..")
const read = f => readFileSync(join(root, f), "utf8")

test("tokens.css and index.js are up to date with tokens.json (run: node scripts/build.mjs)", () => {
  const { tokensCss, indexJs } = generate()
  assert.equal(read("tokens.css"), tokensCss)
  assert.equal(read("index.js"), indexJs)
})

test("every var(--x) in bundle.css is defined in tokens.css", () => {
  const defined = new Set([...read("tokens.css").matchAll(/(--[A-Za-z0-9_\\.-]+)\s*:/g)].map(m => m[1].replace(/\\/g, "")))
  const used = [...read("bundle.css").matchAll(/var\((--[A-Za-z0-9_\\.-]+)/g)].map(m => m[1].replace(/\\/g, ""))
  assert.ok(used.length > 50)
  const missing = [...new Set(used)].filter(n => !defined.has(n))
  assert.deepEqual(missing, [])
})

test("bundle.css has no raw hex values: components read the roles", () => {
  assert.deepEqual(read("bundle.css").match(/#[0-9a-fA-F]{3,8}\b/g) || [], [])
})

test("index.js has no imports, so a Vercel function can load it by relative path", () => {
  assert.doesNotMatch(read("index.js"), /^\s*import\s/m)
  assert.doesNotMatch(read("index.js"), /\brequire\(/)
})

test("the exports every consumer relies on", async () => {
  const t = await import("../index.js")
  for (const name of ["COLOR", "C", "SPACE", "RADIUS", "LAYOUT", "RATIO", "BP", "MOTION", "STATUS", "TEXT_ON", "FONT", "EMAIL", "EMAIL_FONTS_HREF", "TYPE", "EMAIL_TYPE", "ty", "emailTy", "cssVariables"]) {
    assert.ok(name in t, `missing export ${name}`)
  }
  assert.equal(t.COLOR.bg, "#f4ecdc")
  assert.equal(t.C.onAccent, "#f4ecdc")
  assert.equal(t.C.accent, "#2a1f1a")
  assert.equal(t.C.accentHover, "#3d6986")
  assert.equal(t.C.outline, "#2a1f1a")
  assert.equal(t.C.outlineHover, "#3d6986")
  assert.equal(t.C.onAccentHover, "#f4ecdc")
  assert.equal(t.C.brand, "#ffcb40")
  assert.equal(t.C.onBrand, "#2a1f1a")
  assert.equal(t.SPACE["4.5"], "18px")
  assert.equal(t.BP.mobile, 1023)
  assert.equal(t.BP.desktop, 1024)
  assert.equal(t.BP.large, 1440)
  assert.equal(t.LAYOUT.columns, 12)
})

test("no colour is left as an alias, and statuses are all present", async () => {
  const t = await import("../index.js")
  for (const [k, v] of Object.entries(t.COLOR)) assert.match(v, /^#[0-9a-f]{3,8}$/i, k)
  assert.deepEqual(Object.keys(t.STATUS), ["neutral", "progress", "success", "danger"])
})

test("mail output: single-quoted stack, px line-height, capitals only where the style asks", async () => {
  const { emailTy, FONT } = await import("../index.js")
  assert.ok(!FONT.email.includes('"'))
  const label = emailTy("label")
  assert.match(label, /font-size:12px/)
  assert.match(label, /text-transform:uppercase/)
  assert.match(emailTy("body"), /line-height:21px/)
  assert.doesNotMatch(emailTy("body"), /text-transform/)
  assert.throws(() => emailTy("nope"))
})

test("the logo: every variant exists as svg and png, and an svg carries no script", async () => {
  const { LOGO } = await import("../index.js")
  assert.equal(LOGO.variants.length, 6)
  for (const v of LOGO.variants) {
    const svg = read(LOGO.svg(v))
    assert.match(svg, /^<svg /)
    assert.doesNotMatch(svg, /<script|onload=|href="http/i)
    assert.ok(read(LOGO.png(v)).length > 1000, v)
  }
  assert.equal(LOGO.primary, LOGO.svg("primary"))
})

test("the favicon set exists and the svg carries no script", async () => {
  const { FAVICON } = await import("../index.js")
  assert.doesNotMatch(read(FAVICON.svg), /<script|onload=|href="http/i)
  for (const f of [FAVICON.ico, FAVICON.appleTouch, ...Object.values(FAVICON.png)]) assert.ok(read(f).length > 100, f)
})

test("text is 11px on a phone and a computer, 12px in mail, 13px from 1440px; mail takes the last step", async () => {
  const { TYPE, EMAIL_LARGE_CSS, emailTy } = await import("../index.js")
  const css = (await import("node:fs")).readFileSync(new URL("../tokens.css", import.meta.url), "utf8")
  for (const n of ["body", "label", "quote"]) {
    assert.equal(TYPE[n].fontSize, "12px", n)
    assert.equal(TYPE[n].fontSizeLarge, "13px", n)
    assert.equal(TYPE[n].fontSizeDesktop, "11px", n)
    assert.equal(TYPE[n].fontSizeMobile, "11px", n)
  }
  assert.match(css, /@media \(min-width:1440px\)\{:root\{[^}]*--fs-body:13px;/)
  assert.match(css, /@media \(min-width:1024px\)\{:root\{[^}]*--fs-body:11px;/)
  assert.ok(css.indexOf("@media (min-width:1024px)") < css.indexOf("@media (min-width:1440px)"), "the large size must win")
  const mobile = css.slice(css.indexOf("@media (max-width:1023px)"))
  for (const n of ["body", "label", "quote"]) assert.ok(mobile.slice(0, mobile.indexOf("}}")).includes(`--fs-${n}:11px;`), n)
  assert.match(EMAIL_LARGE_CSS, /^@media only screen and \(min-width:1440px\)/)
  assert.ok(emailTy("body").includes("font-size:12px") && emailTy("body").includes("line-height:21px"))
  assert.ok(EMAIL_LARGE_CSS.includes('[style*="font-size:12px"]{font-size:13px!important}'))
  assert.ok(EMAIL_LARGE_CSS.includes('[style*="line-height:19px"]{line-height:21px!important}'))
})

test("the menu panel's links: fluid on a computer, 14px on a phone, capitals", async () => {
  const { TYPE } = await import("../index.js")
  const css = (await import("node:fs")).readFileSync(new URL("../tokens.css", import.meta.url), "utf8")
  assert.equal(TYPE.menu.fontSize, "clamp(16px, 2.4vw, 24px)")
  assert.equal(TYPE.menu.fontSizeMobile, "14px")
  assert.equal(TYPE.menu.uppercase, true)
  assert.match(css, /@media \(max-width:1023px\)\{:root\{[^}]*--fs-menu:14px;/)
})

test("sections keep 140/160px (120/140px on a phone) and open up to 272/312px from 1440px", () => {
  const css = readFileSync(new URL("../tokens.css", import.meta.url), "utf8")
  assert.match(css, /:root\{[^}]*--section-top:140px;[^}]*--section-bottom:160px;[^}]*--section-top-mobile:120px;[^}]*--section-bottom-mobile:140px;/)
  assert.match(css, /@media \(min-width:1440px\)\{:root\{[^}]*--section-top:272px;[^}]*--section-bottom:312px;/)
})
