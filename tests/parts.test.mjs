import { test } from "node:test"
import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { typewriter } from "../parts/title.js"

const read = f => readFileSync(new URL("../" + f, import.meta.url), "utf8")
const css = read("parts/parts.css").replace(/\/\*[\s\S]*?\*\//g, "")

test("parts.css has no raw hex, and every variable it reads is defined", () => {
  assert.deepEqual(css.match(/#[0-9a-fA-F]{3,8}\b/g) || [], [])
  const defined = new Set([...(read("tokens.css") + css).matchAll(/(--[A-Za-z0-9_\\.-]+)\s*:/g)].map(m => m[1].replace(/\\/g, "")))
  const used = [...css.matchAll(/var\((--[A-Za-z0-9_\\.-]+)(,?)/g)].filter(m => !m[2]).map(m => m[1].replace(/\\/g, ""))
  assert.ok(used.length > 30)
  assert.deepEqual([...new Set(used)].filter(n => !defined.has(n)), [])
})

test("yellow is only on words under a real pointer, and nothing is filled, boxed, rounded or faded", () => {
  const yellow = css.split("\n").filter(l => /--brand|--sun-/.test(l))
  assert.equal(yellow.length, 2) // the call to action and the menu's links
  for (const l of yellow) assert.match(l, /^@media \(hover:hover\)\{[^{]*:hover\{color:var\(--sun-300\)\}\}/)
  assert.doesNotMatch(css, /opacity:(0|\.)|border-radius:(?!0)|--accent|text-muted/)
})

test("on a phone everything to tap is 44px", () => {
  assert.match(css, /@media \(max-width:1023px\),\(pointer:coarse\)\{\.sm-cta\{position:relative\}\.sm-cta::after\{content:"";position:absolute;inset:-12px 0\}\}/)
  assert.match(css, /\.sm-line:not\(\.sm-line--named\) input\{min-height:44px/)
  assert.match(css, /\.sm-line--named :is\(input,textarea,select\)\{min-height:44px/)
  assert.match(css, /@media \(max-width:1023px\)\{\.sm-typed\{padding:13px 0\}\}/)
  assert.match(css, /\.sm-menubutton\{[^}]*width:48px;height:48px/)
})

test("a title is spaced out, and breaks only between its words", () => {
  assert.equal(typewriter(" Our  story "), "O\u00a0U\u00a0R   S\u00a0T\u00a0O\u00a0R\u00a0Y")
})

test("text beside a photo follows it down, on a computer only", () => {
  const rule = css.indexOf(".sm-std:has(>.sm-std__body>:is(img,picture,figure,.sm-std__media):not(.sm-std__graphic))>.sm-std__head{position:sticky")
  assert.ok(rule > 0)
  assert.match(css.slice(css.lastIndexOf("@media", rule), rule), /^@media \(min-width:1024px\)/)
})
