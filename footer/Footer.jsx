import { CONSENT_NOTE, NEWSLETTER_FIELDS, NEWSLETTER_SENT, useNewsletterForm } from "./newsletter.js"
import { pieces } from "./links.js"
import { COPYRIGHT, footerText, INFO_EMAIL, PHONE, PHONE_HREF, PRIVACY_URL, WEBSITE_URL } from "./studio.js"

// The footer of every public surface (owner 2026-12-27): the website, the fabric book and the client portal draw this one, so a change
// here reaches all three (bump the submodule in the website and in Vandelay). Its look is footer.css, its fields and SUBSCRIBE parts/parts.css.
//
// `text(id)` answers with the studio's words (studio.js has the ids; footerText() reads them from website_texts()).
// `subscribe(values)` sends the newsletter form (newsletter.js subscribeToNewsletter with the surface's name).
// `logo`: where the surface serves the logo. `privacy`: its own link to the privacy notice, for the site that holds it.
// `words`: the newsletter's words already drawn, for the site whose router takes their links; elsewhere a link to a page or a section
// goes to the website. `anchor`: a "#newsletter" link in a text comes here.
/** @param {{ text?: (id: string) => string, subscribe: Parameters<typeof useNewsletterForm>[0], logo?: string,
 *   privacy?: import("react").ReactNode, words?: import("react").ReactNode, anchor?: boolean, style?: import("react").CSSProperties }} props */
export default function Footer({ text = footerText(null), subscribe, logo = "/images/studio-midori-logo.svg", privacy, words, anchor = false, style }) {
  return (
    <footer id="contact" data-part="site.footer" className="sm-footer" style={style}>
      {/* On a computer two columns: on the left the logo, and the contact at the foot, level with the last line of the newsletter, which
          starts on column 7. On a phone one column: the logo band, the newsletter, the contact. */}
      <div className="sm-footer__grid sm-footer__cols">
        {/* On a phone the logo is centred on a sun-yellow band across the whole width at the very top of the footer. */}
        <img className="sm-footer__logo" src={logo} alt="Studio Midori" width="421" height="100" />
        {text("site.footerNewsletter.show") && <Newsletter text={text} subscribe={subscribe} words={words} anchor={anchor} />}
        {/* Each label on the same row as its value; on a phone each value under its label. */}
        <div className="sm-footer__contact">
          <span className="sm-footer__label sm-footer__label--first">{text("site.footer.email")}</span>
          <a href={`mailto:${INFO_EMAIL}`}>{INFO_EMAIL}</a>
          <span className="sm-footer__label">{text("site.footer.phone")}</span>
          <a href={PHONE_HREF}>{PHONE}</a>
        </div>
      </div>
      <div className="sm-footer__legal">
        <span>{COPYRIGHT}</span>
        {privacy || <a href={PRIVACY_URL} className="sm-footer__privacy">Privacy</a>}
      </div>
    </footer>
  )
}

// The heading, the words, the three fields as bare lines (on a computer the names side by side, SUBSCRIBE on the e-mail's line) and
// the consent note, as plain text on the footer's ink.
/** @param {{ text: (id: string) => string, subscribe: Parameters<typeof useNewsletterForm>[0], words?: import("react").ReactNode, anchor: boolean }} props */
function Newsletter({ text, subscribe, words, anchor }) {
  const { field, onSubmit, status, error } = useNewsletterForm(subscribe)
  const loading = status === "loading"
  const sent = status === "success"
  const own = text("site.footer.newsletter")
  return (
    <div id={anchor ? "newsletter" : undefined} className="sm-footer__col sm-footer__news" data-part="site.footerNewsletter">
      <h2 className="sm-eyebrow sm-footer__news-heading">{text("home.newsletter.heading")}</h2>
      {/* Gone once someone has signed up: it asks for what they have just done. */}
      {own && !sent && <p className="sm-footer__news-words">{words || <Words text={own} />}</p>}
      {!sent && (
        <form className="sm-footer__news-form" onSubmit={onSubmit}>
          {NEWSLETTER_FIELDS.map((name) => (
            <label key={name} className="sm-line">
              <span className="sm-footer__hidden">{field(name).placeholder}</span>
              <input {...field(name)} />
            </label>
          ))}
          <button type="submit" className="sm-cta sm-footer__news-submit" disabled={loading}>{loading ? "Submitting..." : "Subscribe"}</button>
        </form>
      )}
      {/* There from the start, so a screen reader reads what it comes to say. */}
      <div className="sm-footer__news-foot" aria-live="polite">
        {status === "error" && <p className="sm-footer__news-words">{error}</p>}
        <p className="sm-footer__news-words">{sent ? NEWSLETTER_SENT : CONSENT_NOTE}</p>
      </div>
    </div>
  )
}

/** @param {{ text: string }} props */
function Words({ text }) {
  return pieces(text).map((p, i) => {
    if (!p.href) return p.text
    const href = /^[/#]/.test(p.href) ? `${WEBSITE_URL}${p.href.startsWith("#") ? "/" : ""}${p.href}` : p.href
    return <a key={i} href={href} {...(href.startsWith("https://") ? { target: "_blank", rel: "noopener noreferrer" } : {})}>{p.text}</a>
  })
}
