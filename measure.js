// The design rules a machine can check, measured in a real page: run in the browser with `page.evaluate(measureDesign, { colours })`, once for each
// page and width (Vandelay's e2e/portal-design.spec.js, the website's `npm run design`). Answers with what is wrong, one line each; [] is right.
// measureColumns, under it, holds the column rules.
// It holds the owner's standing rules: nothing wider than the window, only the system's colours and its one typeface, no faded text, no round
// corners, yellow only on the logo, no broken photo or one without a text for screen readers, and 44px to tap under 1024px.
// `colours`: every colour allowed, as hex (COLOR in index.js). `logo`: a selector for what may be yellow beside
// the logo itself. `skip`: one for what stands outside the rules, itself and all in it.

/** The widths a page is measured at: a phone, a tablet, and the three computers the tokens switch between. */
export const WIDTHS = [390, 820, 1024, 1440, 1920]

/** Self-contained: the browser gets its source and nothing else of this file.
 * @param {{ colours: string[], logo?: string, skip?: string }} options @returns {string[]} */
export function measureDesign({ colours, logo, skip }) {
  const wrong = new Set()
  const rgb = (/** @type {string} */ hex) => { const n = parseInt(hex.slice(1), 16); return `rgb(${n >> 16}, ${(n >> 8) & 255}, ${n & 255})` }
  const known = new Set(colours.map(rgb))
  const yellow = (/** @type {string} */ c) => { const [r, g, b] = (c.match(/\d+/g) || []).map(Number); return known.has(c) && r > 200 && g > 150 && b < 100 }
  const clear = (/** @type {string} */ c) => c === "transparent" || /^rgba\(.*, 0\)$/.test(c)
  const name = (/** @type {Element} */ e) => `<${e.tagName.toLowerCase()}${typeof e.className === "string" && e.className ? "." + e.className.trim().split(/\s+/).join(".") : ""}> ${(e.getAttribute("aria-label") || e.textContent || e.getAttribute("src") || "").trim().replace(/\s+/g, " ").slice(0, 40)}`
  const ownText = (/** @type {Element} */ e) => [...e.childNodes].some(n => n.nodeType === 3 && (n.textContent || "").trim())
  const wide = document.documentElement.clientWidth
  const TAP = "a[href], button, select, textarea, summary, input:not([type=checkbox], [type=radio], [type=hidden]), label:has(input[type=checkbox])"
  /** How far the area its ::after lays around a thing reaches past it. */
  const reach = (/** @type {Element} */ e, /** @type {CSSStyleDeclaration} */ s, /** @type {"top" | "bottom"} */ side) => {
    const after = getComputedStyle(e, "::after")
    return after.position === "absolute" && s.position !== "static" ? -(parseFloat(after[side]) || 0) : 0
  }
  /** @type {{ e: Element, top: number, bottom: number, left: number, right: number }[]} */
  const taps = []

  if (document.documentElement.scrollWidth > wide) wrong.add(`the page is ${document.documentElement.scrollWidth}px wide in a window of ${wide}px`)

  for (const e of document.querySelectorAll("body *")) {
    if (e.closest("svg, script, style, noscript, option") && e.tagName !== "svg") continue
    if (skip && e.closest(skip)) continue
    if (!e.checkVisibility({ visibilityProperty: true })) continue
    const s = getComputedStyle(e), r = e.getBoundingClientRect()
    const hidden = r.width <= 1 || r.height <= 1 || s.clip === "rect(0px, 0px, 0px, 0px)" || !!e.closest("[class*=sr-only], [class*=__hidden]") // for screen readers

    if (!hidden && (ownText(e) || /^(INPUT|TEXTAREA|SELECT)$/.test(e.tagName))) {
      let scrolls = false, opacity = 1
      for (let p = /** @type {Element | null} */ (e); p; p = p.parentElement) {
        const ps = getComputedStyle(p)
        opacity *= Number(ps.opacity)
        if (p !== document.body && p !== document.documentElement && /auto|scroll|hidden/.test(ps.overflowX)) scrolls = true
      }
      if (!scrolls && (r.right > wide + 1 || r.left < -1)) wrong.add(`outside the window: ${name(e)}`)
      if (opacity < 1) wrong.add(`faded text: ${name(e)}`)
      if (!known.has(s.color)) wrong.add(`text in ${s.color}, not the system's: ${name(e)}`)
      if (yellow(s.color)) wrong.add(`yellow text: ${name(e)}`)
      if (!/^"?Martian Mono/.test(s.fontFamily)) wrong.add(`set in ${s.fontFamily.split(",")[0]}: ${name(e)}`)
    }
    if (!hidden && !clear(s.backgroundColor)) {
      if (yellow(s.backgroundColor) && !/logo/.test(e.className) && !(logo && e.matches(logo))) wrong.add(`yellow ground: ${name(e)}`)
      if (!known.has(s.backgroundColor) && !/^(rgba|color)\(/.test(s.backgroundColor)) wrong.add(`ground in ${s.backgroundColor}, not the system's: ${name(e)}`)
    }
    if (!hidden && parseFloat(s.borderTopLeftRadius) > 2) wrong.add(`round corners: ${name(e)}`)

    // A field's name, its placeholder, is cut at the field's edge without a trace in any width the page can be asked for: set it and see.
    if (!hidden && e instanceof HTMLInputElement && e.placeholder) {
      const p = getComputedStyle(e, "::placeholder"), probe = document.createElement("span")
      probe.textContent = e.placeholder
      probe.style.cssText = "position:absolute;visibility:hidden;white-space:pre"
      for (const k of ["font", "letterSpacing", "textTransform"]) probe.style[k] = p[k]
      document.body.append(probe)
      // The space after the last letter may fall outside.
      const need = probe.getBoundingClientRect().width - (parseFloat(p.letterSpacing) || 0)
      probe.remove()
      if (need > e.clientWidth - parseFloat(s.paddingLeft) - parseFloat(s.paddingRight) + 1) wrong.add(`a field too narrow for its name, ${Math.round(need)}px in ${e.clientWidth}px: ${e.placeholder}`)
    }

    if (e instanceof HTMLImageElement) {
      if (e.complete && e.currentSrc && !e.naturalWidth) wrong.add(`broken photo: ${name(e)}`)
      if (!e.hasAttribute("alt")) wrong.add(`a photo without alt: ${name(e)}`)
    }

    // To tap: the thing itself and the area its ::after lays around it. A link inside a sentence is as high as its line, and
    // links set line by line, one under another, share the room there is: each reaches to the next.
    if (wide < 1024 && !hidden && e.matches(TAP)) {
      const inSentence = s.display === "inline" && !!e.parentElement && ownText(e.parentElement)
      if (!inSentence) taps.push({ e, top: r.top - reach(e, s, "top"), bottom: r.bottom + reach(e, s, "bottom"), left: r.left, right: r.right })
    }
  }
  for (const t of taps) {
    if (t.bottom - t.top >= 43.5) continue
    const beside = taps.filter(o => o !== t && o.left < t.right && o.right > t.left)
    const rows = beside.some(o => o.top <= t.bottom + 1 && o.bottom >= t.top - 1)
    if (!rows || t.bottom - t.top < 32) wrong.add(`${Math.round(t.bottom - t.top)}px to tap: ${name(t.e)}`)
  }
  return [...wrong]
}

/** The column rules (owner 2026-12-29, brand-book.md "Kolumnregler"), on a computer only: text in columns 2-5, 8-11 or, across the page's
 * middle, 4-9, never in 1 or 12; a text set left starts on column 2 or 8; a form's fields count as text; a photo starts or ends at the
 * window's edge, in the middle or in columns 3 and 10; a caption keeps to its photo. Measured where the words stand, not their boxes.
 * For a page on the 12-column grid with the page's margins. Self-contained, as measureDesign.
 * Under 1024px the phone's rules (2026-12-28, brand-book.md "Mobil"): text over all four columns, headings centred and the rest set left; a photo
 * from edge to edge, two across, or as wide as the text; never one alone in a half; a caption 12px in from its photo's left edge.
 * `graphics`: pictures that are not photos. `strip`: words on a graphic, held to 2-11 only. `skip`: what stands outside the grid (the menu).
 * `titles`: lines that belong to a page's title and are centred with it on a phone.
 * @param {{ graphics?: string, strip?: string, skip?: string, titles?: string }} options @returns {string[]} */
export function measureColumns({ graphics, strip, skip, titles }) {
  const wrong = new Set()
  const wide = document.documentElement.clientWidth
  const root = getComputedStyle(document.documentElement)
  const margin = parseFloat(root.getPropertyValue("--page-margin")), gutter = parseFloat(root.getPropertyValue("--gutter"))
  const step = (wide - 2 * margin + gutter) / 12
  const from = (/** @type {number} */ c) => margin + (c - 1) * step // a column's left edge
  const to = (/** @type {number} */ c) => margin + c * step - gutter // its right edge
  const near = (/** @type {number} */ a, /** @type {number} */ b) => Math.abs(a - b) <= 1.5
  const within = (/** @type {{ left: number, right: number }} */ r, /** @type {number} */ a, /** @type {number} */ b) => r.left >= from(a) - 1.5 && r.right <= to(b) + 1.5
  const at = (/** @type {{ left: number, right: number }} */ r) => `${((r.left - margin) / step + 1).toFixed(1)} to ${((r.right - margin + gutter) / step).toFixed(1)}`
  const name = (/** @type {Element} */ e) => (e.textContent || e.getAttribute("placeholder") || e.getAttribute("alt") || "").trim().replace(/\s+/g, " ").slice(0, 40)
  const out = (/** @type {Element} */ e) => !e.checkVisibility({ visibilityProperty: true }) || !!e.closest("[class*=sr-only], [class*=__hidden]") || !!(skip && e.closest(skip))

  /** Each block of words, or field, and how far its words reach. @type {Map<Element, { left: number, right: number }>} */
  const blocks = new Map()
  const reach = (/** @type {Element} */ e, /** @type {DOMRect} */ r) => {
    const b = blocks.get(e)
    blocks.set(e, b ? { left: Math.min(b.left, r.left), right: Math.max(b.right, r.right) } : { left: r.left, right: r.right })
  }
  const words = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
  for (let n = words.nextNode(); n; n = words.nextNode()) {
    const e = n.parentElement
    if (!e || !(n.textContent || "").trim() || e.closest("script, style, noscript, option") || out(e)) continue
    const range = document.createRange()
    range.selectNodeContents(n)
    for (const r of range.getClientRects()) if (r.width > 1) reach(e.closest("figcaption, p, h1, h2, h3, li, summary, legend") || e.closest("label, a, button") || e, r)
  }
  for (const e of document.querySelectorAll("input:not([type=checkbox], [type=radio], [type=hidden]), textarea, select")) if (!out(e)) reach(e, e.getBoundingClientRect())

  if (wide < 1024) {
    const m = parseFloat(root.getPropertyValue("--page-margin-mobile")), edge = parseFloat(root.getPropertyValue("--edge-mobile")), half = wide / 2
    const px = (/** @type {{ left: number, right: number }} */ r) => `${Math.round(r.left)}px from the left, ${Math.round(wide - r.right)}px from the right`
    const beside = (/** @type {Element} */ e, /** @type {Element} */ o) => { const a = e.getBoundingClientRect(), b = o.getBoundingClientRect(); return b.top < a.bottom - 1 && b.bottom > a.top + 1 }
    for (const [e, r] of blocks) {
      const figure = e.closest("figure")
      if (e.closest("figcaption") && figure) {
        const f = figure.getBoundingClientRect()
        if (!near(r.left, f.left + edge) || r.right > f.right + 1.5) wrong.add(`a caption not ${edge}px in from its photo: ${name(e)}`)
        continue
      }
      if (r.left < m - 1.5 || r.right > wide - m + 1.5) { wrong.add(`text outside the margins, ${px(r)}: ${name(e)}`); continue }
      if (strip && e.closest(strip)) continue
      if (e.matches("h1, h2, h3") || (titles && e.closest(titles))) {
        if (Math.abs(r.left - (wide - r.right)) > 4) wrong.add(`a heading not centred, ${px(r)}: ${name(e)}`)
      } else if (/^(center|right|end)$/.test(getComputedStyle(e).textAlign) && e.tagName !== "BUTTON") wrong.add(`text not set left: ${name(e)}`)
      else if (!near(r.left, m) && ![...blocks].some(([o, b]) => o !== e && b.right <= r.left && beside(e, o))) wrong.add(`text that does not start on the margin, ${px(r)}: ${name(e)}`)
    }
    const photos = [...document.querySelectorAll("img, video")].filter((e) => !out(e) && !(graphics && e.closest(graphics)) && e.getBoundingClientRect().width > 1)
    for (const e of photos) {
      const r = e.getBoundingClientRect(), left = r.left <= 1.5, right = r.right >= wide - 1.5
      if ((left && right) || (near(r.left, m) && near(r.right, wide - m))) continue
      if ((left && r.right <= half && r.right > half - 12) || (right && r.left >= half && r.left < half + 12)) {
        if (!photos.some((o) => o !== e && beside(e, o))) wrong.add(`a photo alone in one half: ${name(e)}`)
      } else wrong.add(`a photo ${px(r)}: ${name(e)}`)
    }
    return [...wrong]
  }

  /** Where the words set left in each half of a section start. @type {Map<Element | null, { left?: [number, Element], right?: [number, Element] }>} */
  const starts = new Map()
  for (const [e, r] of blocks) {
    const figure = e.closest("figure")
    if (e.closest("figcaption") && figure) {
      const f = figure.getBoundingClientRect()
      if (r.left < f.left - 1.5 || r.right > f.right + 1.5) wrong.add(`a caption outside its photo, columns ${at(r)}: ${name(e)}`)
      continue
    }
    if (!within(r, 2, 11)) { wrong.add(`text in column 1 or 12, columns ${at(r)}: ${name(e)}`); continue }
    if (strip && e.closest(strip)) continue
    const side = within(r, 2, 5) ? "left" : within(r, 8, 11) ? "right" : null
    if (!side) { if (!within(r, 4, 9)) wrong.add(`text outside 2-5, 8-11 and 4-9, columns ${at(r)}: ${name(e)}`); continue }
    if (/center/.test(getComputedStyle(e).textAlign) || /^(INPUT|TEXTAREA|SELECT)$/.test(e.tagName)) continue
    const section = e.closest("section, footer"), s = starts.get(section) || {}, first = s[side]
    if (!first || r.left < first[0]) s[side] = [r.left, e]
    starts.set(section, s)
  }
  for (const { left, right } of starts.values()) {
    if (left && !near(left[0], from(2))) wrong.add(`a text on the left that does not start on column 2: ${name(left[1])}`)
    if (right && !near(right[0], from(8))) wrong.add(`a text on the right that does not start on column 8: ${name(right[1])}`)
  }

  for (const e of document.querySelectorAll("img, video")) {
    if (out(e) || (graphics && e.closest(graphics))) continue
    const r = e.getBoundingClientRect()
    if (r.width <= 1) continue
    // In the middle: on column 7's left edge, column 6's right edge or the line between them.
    const middle = [r.left, r.right].some((x) => x >= to(6) - 1.5 && x <= from(7) + 1.5)
    if (!(r.left <= 1.5 || r.right >= wide - 1.5 || middle || near(r.left, from(3)) || near(r.right, to(10)))) wrong.add(`a photo in columns ${at(r)}: ${name(e)}`)
  }
  return [...wrong]
}
