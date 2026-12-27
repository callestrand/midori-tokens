/** A page's title spaced out as a typewriter marks one: capitals, one space between letters, three between words. The space inside a word
 *  does not break, so a title too long for a small phone breaks between its words. Give the element the plain words as its aria-label.
 * @param {string} s */
export const typewriter = (s) => s.trim().toUpperCase().split(/\s+/).filter(Boolean).map(w => [...w].join("\u00a0")).join("   ")
