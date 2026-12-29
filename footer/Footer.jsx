import { CONSENT_NOTE, NEWSLETTER_FIELDS, NEWSLETTER_SENT, useNewsletterForm } from "./newsletter.js"
import { pieces } from "./links.js"
import { contactOf, COPYRIGHT, footerText, PHONE_NAME, PRIVACY_URL, WEBSITE_URL } from "./studio.js"

// The footer of every public surface (owner 2026-12-27): the website, the fabric book and the client portal draw this one, so a change
// here reaches all three (bump the submodule in the website and in Vandelay). Its look is footer.css.
// The logo, the contact, the newsletter where the surface hands it `subscribe` (back 2026-12-29: the website and the fabric book; the
// client portal hands none and has none), the copyright line.
//
// `text(id)` answers with the studio's words (studio.js has the ids; footerText() reads them from website_texts()).
// `contact`: the studio's address and number, contactOf() of the same answer. `logo`: where the surface serves the logo. `privacy`: its own link to the privacy notice, for the site that holds it.
// `subscribe(values)` sends the newsletter form (newsletter.js subscribeToNewsletter with the surface's name). Its words are the website's
// "home.newsletter.*"; `words`: the same already drawn, for the site whose router takes their links; elsewhere a link to a page or a
// section goes to the website.
/** @param {{ text?: (id: string) => string, contact?: { email: string, phone: string, phoneHref: string }, logo?: string, privacy?: import("react").ReactNode, subscribe?: Parameters<typeof useNewsletterForm>[0], words?: import("react").ReactNode, style?: import("react").CSSProperties }} props */
export default function Footer({ text = footerText(null), contact = contactOf(null), logo = "/images/studio-midori-logo.svg", privacy, subscribe, words, style }) {
  return (
    <footer id="contact" data-part="site.footer" className="sm-footer" style={style}>
      {/* On a computer the logo in columns 2-5 and the contact at the foot of them, the newsletter in 8-11 beside both. On a phone one
          column: the logo in the middle, the contact, the newsletter (2026-12-29). */}
      <div className="sm-footer__grid sm-footer__cols">
        <img className="sm-footer__logo" src={logo} alt="Studio Midori" width="421" height="100" />
        {/* Each label on the same row as its value; on a phone each value under its label. */}
        <div className="sm-footer__contact">
          <span className="sm-footer__label">{text("site.footer.email")}</span>
          <a href={`mailto:${contact.email}`}>{contact.email}</a>
          <span className="sm-footer__label">{text("site.footer.phone")}</span>
          <span className="sm-footer__phone"><a href={contact.phoneHref}>{contact.phone}</a> ({PHONE_NAME})</span>
        </div>
        {subscribe && text("home.newsletter.show") && <Newsletter text={text} subscribe={subscribe} words={words} />}
      </div>
      <div className="sm-footer__legal">
        <span>{COPYRIGHT}</span>
        {privacy || <a href={PRIVACY_URL} className="sm-footer__privacy">Privacy</a>}
      </div>
    </footer>
  )
}

// The heading, the words, the three fields as bare lines (on a computer the names side by side, SUBSCRIBE on the e-mail's line) and
// the consent note, as plain text on the footer's ink. A "#newsletter" link in a text comes here.
/** @param {{ text: (id: string) => string, subscribe: Parameters<typeof useNewsletterForm>[0], words?: import("react").ReactNode }} props */
function Newsletter({ text, subscribe, words }) {
  const { field, onSubmit, status, error } = useNewsletterForm(subscribe)
  const loading = status === "loading"
  const sent = status === "success"
  const own = text("home.newsletter.body")
  return (
    <div id="newsletter" className="sm-footer__news" data-part="home.newsletter">
      <h2 className="sm-eyebrow sm-footer__news-heading">{text("home.newsletter.heading")}</h2>
      {/* Gone once someone has signed up: it asks for what they have just done. */}
      {own && !sent && <div className="sm-footer__news-words">{words || <Words text={own} />}</div>}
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
      <div className="sm-footer__news-words" aria-live="polite">
        {status === "error" && <p>{error}</p>}
        <p>{sent ? NEWSLETTER_SENT : CONSENT_NOTE}</p>
      </div>
    </div>
  )
}

/** @param {{ text: string }} props */
function Words({ text }) {
  return text.split(/\n\s*\n/).map((paragraph, n) => (
    <p key={n}>{pieces(paragraph.trim()).map((p, i) => {
      if (!p.href) return p.text
      const href = /^[/#]/.test(p.href) ? `${WEBSITE_URL}${p.href.startsWith("#") ? "/" : ""}${p.href}` : p.href
      return <a key={i} href={href} {...(href.startsWith("https://") ? { target: "_blank", rel: "noopener noreferrer" } : {})}>{p.text}</a>
    })}</p>
  ))
}
