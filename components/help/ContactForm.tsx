"use client";

import { useActionState } from "react";
import { sendEnquiry } from "@/lib/email/actions";
import styles from "./help.module.css";

const feedback: Record<string, string> = {
  invalid: "Enter a valid email address and a message between 10 and 4,000 characters.",
  wait: "Please wait before sending another message.",
  unavailable: "Your message could not be sent. Please try again later.",
};

export default function ContactForm() {
  const [result, submit, pending] = useActionState(sendEnquiry, "");
  if (result === "sent") return <p role="status">Your message is on its way to Blossom. We’ll reply to the email address you gave us.</p>;
  return <form className={styles.form} action={submit}>
    <label className={styles.field}>Your email<input type="email" name="email" autoComplete="email" maxLength={254} required /></label>
    <label className={`${styles.field} ${styles.wide}`}>Message<textarea name="message" minLength={10} maxLength={4000} rows={4} required /></label>
    <button className={styles.submit} disabled={pending}>{pending ? "Sending…" : "Send enquiry"}</button>
    {feedback[result] && <p className={styles.wide} role="status">{feedback[result]}</p>}
  </form>;
}
