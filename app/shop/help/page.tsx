import type { Metadata } from "next";
import ContactForm from "@/components/help/ContactForm";
import FaqList from "@/components/help/FaqList";
import styles from "./help.module.css";

export const metadata: Metadata = {
  title: "Customer care",
  description: "Orders, delivery, returns, sizing and payment help from the Blossom team.",
  alternates: { canonical: "/shop/help" },
};

const CHANNELS = [
  { title: "Chat", text: "Talk to a person, usually within a few minutes.", detail: "Mon-Sat, 9:00-18:00" },
  { title: "Email", text: "Send the details and we will reply within one working day.", detail: "care@yourbrand.example" },
  { title: "Phone", text: "Prefer to talk? Call us during opening hours.", detail: "+00 000 000 0000" },
];

export default function HelpPage() {
  return (
    <main tabIndex={-1} id="mainContent" className={styles.page}>
      <div className={styles.wrap}>
        <header className={styles.hero}>
          <h1 className={styles.h1}>How can we help?</h1>
        </header>

        <FaqList />

        <section className={styles.section} aria-labelledby="contact-title">
          <h2 className={styles.h2} id="contact-title">
            Still need a hand?
          </h2>
          <div className={styles.channels}>
            {CHANNELS.map((c) => (
              <div className={styles.channel} key={c.title}>
                <h3>{c.title}</h3>
                <p>{c.text}</p>
                <strong>{c.detail}</strong>
              </div>
            ))}
          </div>
        </section>

        <section className={styles.section} aria-labelledby="form-title">
          <h2 className={styles.h2} id="form-title">
            Send us a message
          </h2>
          <ContactForm />
        </section>

        <section className={`${styles.section} ${styles.bottom}`} aria-label="Policies">
          <div className={styles.policy} id="returns">
            <h3>Delivery and returns</h3>
            <p>Replace with the delivery areas and times, shipping charges, and how and when a customer can return or exchange an item.</p>
          </div>
          <div className={styles.policy} id="terms">
            <h3>Terms of use</h3>
            <p>Replace with the terms of use. State who the terms apply to, what the customer agrees to and how changes are communicated.</p>
          </div>
          <div className={styles.policy} id="privacy">
            <h3>Privacy policy</h3>
            <p>Replace with the privacy policy: what data is collected, why, how long it is kept and how to ask for it to be deleted.</p>
          </div>
        </section>
      </div>
    </main>
  );
}
