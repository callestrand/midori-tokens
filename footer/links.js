// The studio's texts write a link as [words](target). mailto:, tel:, https://, #section or /page (never //host, nor /\host, which a
// browser reads as //host); anything else reads as plain text. Vandelay's WEBSITE_LINK_TARGET is the same expression.
export const LINK_TARGET = /^(mailto:|tel:|https:\/\/|#[A-Za-z][\w-]*$|\/(?![/\\]))/

/** A paragraph as pieces: { text }, or { text, href } for a link. @param {string} p @returns {{ text: string, href?: string }[]} */
export function pieces(p) {
  const out = []
  let last = 0
  for (const m of p.matchAll(/\[([^\]\n]+)\]\(([^)\s]*)\)/g)) {
    if (!LINK_TARGET.test(m[2])) continue
    if (m.index > last) out.push({ text: p.slice(last, m.index) })
    out.push({ text: m[1], href: m[2] })
    last = m.index + m[0].length
  }
  if (last < p.length) out.push({ text: p.slice(last) })
  return out
}
