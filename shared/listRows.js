// How a list of facts is filtered and sorted: Vandelay's Materials tables and the website's fabric book, which show the same registry.
// No imports, so both can load it. A column is { key, label, get(row) } and may have:
//   facet: a filter with a box per value; number: it sorts by size; show(row): what its cell says, when that is not get(row);
//   compare(a, b): an order of its own.

/** @template R @typedef {{ key: string, label: string, facet?: boolean, number?: boolean, get: (r: R) => unknown, show?: (r: R) => string, compare?: (a: R, b: R) => number }} Column */

/** @param {unknown} v */
export const text = (v) => (v == null ? "" : String(v))
/** As a reader sorts: "9" before "10", "a" beside "A". @param {string} a @param {string} b */
export const collate = (a, b) => a.localeCompare(b, "en", { numeric: true, sensitivity: "base" })

/** What a cell says. @template R @param {Column<R>} col @param {R} row */
export const cellText = (col, row) => (col.show ? col.show(row) : text(col.get(row)))

/** Each facet column's values, sorted, blanks left out. @template R @param {R[]} rows @param {Column<R>[]} columns @returns {Record<string, string[]>} */
export function facetValues(rows, columns) {
  return Object.fromEntries(columns.filter((c) => c.facet)
    .map((c) => [c.key, [...new Set(rows.map((r) => text(c.get(r)).trim()).filter(Boolean))].sort(collate)]))
}

/** The chosen filter values the list still has a box for. One on a category since deleted, or on a value no row has now, would empty the
 *  list with nothing left to untick. `renamed`: the keys a stored filter may have from before, and what they are called now.
 *  @param {unknown} filters @param {Record<string, string[]>} facets @param {Record<string, string>} [renamed] @returns {Record<string, string[]>} */
export function liveFilters(filters, facets, renamed = {}) {
  /** @type {Record<string, string[]>} */
  const out = {}
  for (const [stored, accepted] of Object.entries(filters && typeof filters === "object" ? filters : {})) {
    const key = Object.hasOwn(renamed, stored) ? renamed[stored] : stored
    const offered = Object.hasOwn(facets, key) && Array.isArray(facets[key]) ? facets[key] : []
    const kept = (Array.isArray(accepted) ? accepted : []).filter((v) => offered.includes(v))
    if (kept.length) out[key] = [...new Set([...(out[key] || []), ...kept])]
  }
  return out
}

/** The rows that hold the searched words in one of `searched` (every column unless given) and have a chosen value in every filter. An empty filter, or
 *  one on a column the list does not have, filters nothing.
 *  @template R @param {R[]} rows @param {Column<R>[]} columns
 *  @param {{ search?: string, filters?: Record<string, string[] | null | undefined>, searched?: ((r: R) => unknown)[] }} [opts] */
export function filterRows(rows, columns, { search = "", filters = {}, searched } = {}) {
  const q = search.trim().toLowerCase()
  const chosen = columns.flatMap((c) => (filters[c.key]?.length ? [{ c, values: /** @type {string[]} */ (filters[c.key]) }] : []))
  const says = searched || columns.map((c) => (/** @type {R} */ r) => cellText(c, r))
  return rows.filter((r) => chosen.every(({ c, values }) => values.includes(text(c.get(r)).trim()))
    && (!q || says.some((f) => text(f(r)).toLowerCase().includes(q))))
}

/** A sorted copy. Blank cells stand last whichever way the column runs. @template R @param {R[]} rows @param {Column<R>[]} columns
 *  @param {string | null | undefined} key none: the rows as they are @param {string} [dir] "asc" or "desc" */
export function sortRows(rows, columns, key, dir = "asc") {
  const c = columns.find((x) => x.key === key)
  if (!c) return rows
  const d = dir === "desc" ? -1 : 1
  const blank = (/** @type {R} */ r) => { const v = c.get(r); return v == null || v === "" || Number.isNaN(v) }
  return [...rows].sort((a, b) => {
    const ba = blank(a), bb = blank(b)
    if (ba || bb) return ba === bb ? 0 : ba ? 1 : -1
    if (c.compare) return d * c.compare(a, b)
    if (c.number) return d * (Number(c.get(a)) - Number(c.get(b)))
    return d * collate(text(c.get(a)), text(c.get(b)))
  })
}
