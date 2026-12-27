// The design rules a machine can check, measured in a real page: run in the browser with `page.evaluate(measureDesign, { colours })`, once for each
// page and width (Vandelay's e2e/portal-design.spec.js, the website's `npm run design`). Answers with what is wrong, one line each; [] is right.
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
