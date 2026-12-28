// What a first or a last name may be, wherever the studio asks for one: the website's forms and Vandelay's signup route (which
// refuses what does not pass). No imports, so a browser, a Vercel function and a test can all load it.
//
// Letters (any script, with combining marks), then letters, spaces, hyphens, apostrophes and full stops: "Anna-Karin", "O'Brien",
// "J. R.", "Åsa". No digits, no "@", no "/" or ":", so no address and no markup can ride in on a name that is printed into an email
// to an address the sender does not have to own. A full stop must end a word ("J. R.", not "J.R."): otherwise "www.example.com" is
// a name, and mail clients turn a bare domain into a link.
export const NAME_MAX = 50
const NAME_RE = /^[\p{L}\p{M}][\p{L}\p{M}' .\-’]*$/u
const DOMAIN_LIKE_RE = /\.[\p{L}\p{M}]/u

/** A name part cleaned for storage, its spaces collapsed, or "" for anything that is not a plausible name. @param {unknown} v @returns {string} */
export function cleanNamePart(v) {
  if (typeof v !== "string") return ""
  const s = v.replace(/\s+/g, " ").trim()
  return !s || s.length > NAME_MAX || !NAME_RE.test(s) || DOMAIN_LIKE_RE.test(s) ? "" : s
}
/** @param {unknown} v */
export const isValidName = (v) => cleanNamePart(v) !== ""
