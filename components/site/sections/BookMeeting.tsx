import { BRAND } from "@/lib/brand";
import s from "./sections.module.css";

/** Booking (Calendly inline) and direct contact. Shows a placeholder panel until the Calendly link is set. */
export default function BookMeeting() {
  const calendlySrc = BRAND.calendlyUrl ? `${BRAND.calendlyUrl}?hide_gdpr_banner=1` : "";
  const contacts = [
    { label: "Phone", value: BRAND.phone, href: `tel:${BRAND.phone.replace(/\s/g, "")}` },
    { label: "WhatsApp", value: "Message us", href: `https://wa.me/${BRAND.whatsapp}` },
    { label: "Email", value: BRAND.email, href: `mailto:${BRAND.email}` },
  ];

  return (
    <section id="book" className={`${s.wrap} ${s.section}`} aria-labelledby="book-heading">
      <div className={s.book}>
        <div id="contact">
          <p className={s.eyebrow}>Book a meeting</p>
          <h2 id="book-heading" className={s.h2}>
            Let’s talk about your next uniform order.
          </h2>
          <p className={s.lead}>Pick a time that suits you. We come to your institution with fabric samples and a sample set.</p>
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
              <span>Visit</span>
              <a href={`https://maps.google.com/?q=${encodeURIComponent(BRAND.address)}`} target="_blank" rel="noopener noreferrer">
                {BRAND.address}
              </a>
            </li>
          </ul>
          {BRAND.profilePdf && (
            <p style={{ marginTop: "2rem" }}>
              <a href={BRAND.profilePdf} className={`${s.pill} ${s.pillGhost}`} download>
                Download company profile
              </a>
            </p>
          )}
        </div>

        {calendlySrc ? (
          <iframe className={s.calendar} src={calendlySrc} title={`Book a meeting with ${BRAND.name}`} loading="lazy" />
        ) : (
          <div className={s.calendarEmpty} role="note">
            <strong>Booking calendar</strong>
            <span>The Calendly scheduler appears here once the link is added in lib/brand.ts.</span>
          </div>
        )}
      </div>
    </section>
  );
}
