import { test } from "node:test"
import assert from "node:assert/strict"
import { cellText, facetValues, filterRows, liveFilters, sortRows } from "../shared/listRows.js"
import { cleanNamePart, isValidName } from "../shared/personName.js"

const columns = [
  { key: "code", label: "Code", get: (r) => r.code },
  { key: "mill", label: "Mill", facet: true, get: (r) => r.mill, compare: (a, b) => a.rank - b.rank },
  { key: "weight", label: "Weight", number: true, get: (r) => r.weight, show: (r) => `${r.weight ?? ""} g` },
]
const rows = [{ code: "10", mill: "B", rank: 1, weight: 300 }, { code: "9", mill: "A ", rank: 2, weight: null }, { code: "x", mill: "", rank: 3, weight: 90 }]
const codes = (list) => list.map((r) => r.code)

test("a filter offers each value once, sorted, without blanks", () => assert.deepEqual(facetValues([...rows, rows[0]], columns), { mill: ["A", "B"] }))
test("a chosen value the list no longer has is dropped, and an old key reads as its new one", () => {
  assert.deepEqual(liveFilters({ mill: ["A", "Gone"], other: ["A"], wrong: "A" }, { mill: ["A", "B"] }), { mill: ["A"] })
  assert.deepEqual(liveFilters({ merchant: ["B"], mill: ["A"] }, { mill: ["A", "B"] }, { merchant: "mill" }), { mill: ["B", "A"] })
  assert.deepEqual(liveFilters({ toString: ["A"] }, { mill: ["A"] }, { merchant: "mill" }), {})
  assert.deepEqual(liveFilters(null, {}), {})
})
test("rows are filtered by value and searched by what their cells say, or by what the list names", () => {
  assert.deepEqual(codes(filterRows(rows, columns, { filters: { mill: ["A"], gone: ["x"], code: [] } })), ["9"])
  assert.deepEqual(codes(filterRows(rows, columns, { search: " 90 G " })), ["x"])
  assert.deepEqual(codes(filterRows(rows, columns, { search: "90", searched: [(r) => r.code] })), [])
})
test("numbers sort by size, words as a reader sorts, blanks last both ways", () => {
  assert.deepEqual(codes(sortRows(rows, columns, "code")), ["9", "10", "x"])
  assert.deepEqual(codes(sortRows(rows, columns, "weight")), ["x", "10", "9"])
  assert.deepEqual(codes(sortRows(rows, columns, "weight", "desc")), ["10", "x", "9"])
  assert.deepEqual(codes(sortRows(rows, columns, "mill", "desc")), ["9", "10", "x"])
  assert.equal(sortRows(rows, columns, "none"), rows)
  assert.equal(cellText(columns[2], rows[0]), "300 g")
})
test("a name is letters, never an address", () => {
  assert.equal(cleanNamePart("  Anna  Karin "), "Anna Karin")
  for (const ok of ["O'Brien", "J. R.", "Åsa"]) assert.ok(isValidName(ok), ok)
  for (const no of ["", "www.example.com", "a@b", "R2", "x".repeat(51), null]) assert.ok(!isValidName(no), String(no))
})
