import { BRAND } from "@/lib/brand";
import { CONTACT } from "@/lib/content/site";
import { getBookingUrl, partnershipEmail } from "@/lib/partnershipContact";
import { enquiryMailbox } from "@/lib/email/subscriptions";
import ContactForm from "@/components/help/ContactForm";
import Link from "next/link";
import Arrow from "@/components/ui/Arrow";
import s from "./sections.module.css";

export default function BookMeeting() {
  const calendlySrc = getBookingUrl();
  const mailbox = enquiryMailbox();
  const care = process.env.BLOSSOM_CARE_EMAIL?.trim();
  const email = care && /^[^\s@?&#]+@[^\s@?&#]+\.[^\s@?&#]+$/.test(care) ? care : partnershipEmail;
  const contacts = [
    ...(BRAND.phone ? [{ label: "Phone", value: BRAND.phone, href: `tel:${BRAND.phone.replace(/\s/g, "")}` }] : []),
    ...(/^\d{7,15}$/.test(BRAND.whatsapp) ? [{ label: "WhatsApp", value: "Message us", href: `https://wa.me/${BRAND.whatsapp}` }] : []),
    ...(email ? [{ label: "Email", value: email, href: `mailto:${email}` }] : []),
    ...(BRAND.address ? [{ label: "Visit", value: BRAND.address, href: `https://maps.google.com/?q=${encodeURIComponent(BRAND.address)}` }] : []),
  ];

  const available = Boolean(mailbox || calendlySrc || BRAND.phone || email || /^\d{7,15}$/.test(BRAND.whatsapp));

  return (
    <section className={`${s.wrap} ${s.pageHero}`} aria-labelledby="page-heading">
      <div className={s.book}>
        <div>
          <p className={s.eyebrow}>Contact</p>
          <h1 id="page-heading" className={s.headline}>
            {available ? CONTACT.headline : "How can we help?"}
          </h1>
          <p className={s.heroLede}>{available ? CONTACT.lede : "Online enquiries are closed during the preview. For an existing order, contact the seller on your invoice and include your order number."}</p>
          {contacts.length > 0 && <ul className={s.contactList}>
            {contacts.map((c) => (
              <li key={c.label}>
                <span>{c.label}</span>
                <a href={c.href} {...(c.href.startsWith("https") ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
                  {c.value}
                </a>
              </li>
            ))}
          </ul>}
          {mailbox && <ContactForm />}
          <nav className={s.helpLinks} aria-label="Customer care">
            <Link href="/journal#material-care">How to measure a shirt <Arrow diagonal /></Link>
            <Link href="/partnerships#enquire">Plan a uniform order <Arrow diagonal /></Link>
            <Link href="/shop/help/delivery-returns">Delivery and returns <Arrow diagonal /></Link>
            <Link href="/shop/help">Help and FAQs <Arrow diagonal /></Link>
          </nav>
          {BRAND.profilePdf && (
            <p className={s.profileLink}>
              <a href={BRAND.profilePdf} className={`${s.pill} ${s.pillGhost}`} download>
                Download company profile
              </a>
            </p>
          )}
        </div>

        <div id="book" className={s.booking}>
          {calendlySrc ? (
            <>
              <iframe className={s.calendar} src={calendlySrc.href} title={`Book a meeting with ${BRAND.name}`} loading="lazy" referrerPolicy="no-referrer" />
              <a href={calendlySrc.href}>Open the meeting calendar</a>
            </>
          ) : (
            <div className={s.cloth} aria-hidden="true" />
          )}
        </div>
      </div>
    </section>
  );
}
