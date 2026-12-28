import { contactOf, COPYRIGHT, footerText, PRIVACY_URL } from "./studio.js"

// The footer of every public surface (owner 2026-12-27): the website, the fabric book and the client portal draw this one, so a change
// here reaches all three (bump the submodule in the website and in Vandelay). Its look is footer.css.
// The logo, the contact, the copyright line; no newsletter (2026-12-28: it has its section on the website, on the front page and About us).
//
// `text(id)` answers with the studio's words (studio.js has the ids; footerText() reads them from website_texts()).
// `contact`: the studio's address and number, contactOf() of the same answer. `logo`: where the surface serves the logo. `privacy`: its own link to the privacy notice, for the site that holds it.
/** @param {{ text?: (id: string) => string, contact?: { email: string, phone: string, phoneHref: string }, logo?: string, privacy?: import("react").ReactNode, style?: import("react").CSSProperties }} props */
export default function Footer({ text = footerText(null), contact = contactOf(null), logo = "/images/studio-midori-logo.svg", privacy, style }) {
  return (
    <footer id="contact" data-part="site.footer" className="sm-footer" style={style}>
      {/* The logo with the contact under it: in columns 2-5 on a computer, set left on a phone. */}
      <div className="sm-footer__grid sm-footer__cols">
        <img className="sm-footer__logo" src={logo} alt="Studio Midori" width="421" height="100" />
        {/* Each label on the same row as its value; on a phone each value under its label. */}
        <div className="sm-footer__contact">
          <span className="sm-footer__label">{text("site.footer.email")}</span>
          <a href={`mailto:${contact.email}`}>{contact.email}</a>
          <span className="sm-footer__label">{text("site.footer.phone")}</span>
          <a href={contact.phoneHref}>{contact.phone}</a>
        </div>
      </div>
      <div className="sm-footer__legal">
        <span>{COPYRIGHT}</span>
        {privacy || <a href={PRIVACY_URL} className="sm-footer__privacy">Privacy</a>}
      </div>
    </footer>
  )
}
