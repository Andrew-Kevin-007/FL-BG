import { BRAND } from "@/lib/brand";
import { CONTACT } from "@/lib/content/site";
import s from "./sections.module.css";

/** Contact page body: direct contact details beside the Calendly scheduler.
 *  Shows a placeholder panel until the Calendly link is set in lib/brand.ts. */
export default function BookMeeting() {
  const calendlySrc = BRAND.calendlyUrl ? `${BRAND.calendlyUrl}?hide_gdpr_banner=1` : "";
  const contacts = [
    { label: "Phone", value: BRAND.phone, href: `tel:${BRAND.phone.replace(/\s/g, "")}` },
    { label: "WhatsApp", value: "Message us", href: `https://wa.me/${BRAND.whatsapp}` },
    { label: "Email", value: BRAND.email, href: `mailto:${BRAND.email}` },
    { label: "Visit", value: BRAND.address, href: `https://maps.google.com/?q=${encodeURIComponent(BRAND.address)}` },
  ];

  return (
    <section className={`${s.wrap} ${s.pageHero}`} aria-labelledby="page-heading">
      <div className={s.book}>
        <div>
          <p className={s.eyebrow}>Contact</p>
          <h1 id="page-heading" className={s.headline}>
            {CONTACT.headline}
          </h1>
          <p className={s.heroLede}>{CONTACT.lede}</p>
          <ul className={s.contactList}>
            {contacts.map((c) => (
              <li key={c.label}>
                <span>{c.label}</span>
                <a href={c.href} {...(c.href.startsWith("https") ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
                  {c.value}
                </a>
              </li>
            ))}
            <li>
              <span>Hours</span>
              <span className={s.contactValue}>{CONTACT.hours}</span>
            </li>
          </ul>
          {BRAND.profilePdf && (
            <p className={s.profileLink}>
              <a href={BRAND.profilePdf} className={`${s.pill} ${s.pillGhost}`} download>
                Download company profile
              </a>
            </p>
          )}
        </div>

        <div id="book">
          {calendlySrc ? (
            <iframe className={s.calendar} src={calendlySrc} title={`Book a meeting with ${BRAND.name}`} loading="lazy" />
          ) : (
            <div className={s.calendarEmpty} role="note">
              <strong>Book a meeting</strong>
              <span>The Calendly scheduler appears here once the link is added in lib/brand.ts.</span>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
