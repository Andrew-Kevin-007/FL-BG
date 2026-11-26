"use client";

import { useState, type FormEvent } from "react";
import styles from "@/app/shop/help/help.module.css";

type Errors = Partial<Record<"name" | "email" | "message", string>>;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validate(data: FormData): Errors {
  const errors: Errors = {};
  if (!String(data.get("name") ?? "").trim()) errors.name = "Enter your name";
  if (!EMAIL.test(String(data.get("email") ?? "").trim())) errors.email = "Enter a valid email address";
  if (String(data.get("message") ?? "").trim().length < 10) errors.message = "Tell us a little more (10+ characters)";
  return errors;
}

/** Front-end only: validates and shows a confirmation. Connect `submit` to a real endpoint. */
export default function ContactForm() {
  const [errors, setErrors] = useState<Errors>({});
  const [sent, setSent] = useState(false);

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const found = validate(new FormData(e.currentTarget));
    setErrors(found);
    if (Object.keys(found).length === 0) setSent(true);
  };

  if (sent) {
    return (
      <div className={styles.sent} role="status">
        <h3>Thanks, we have your message.</h3>
        <p>We usually reply within one working day.</p>
      </div>
    );
  }

  return (
    <form className={styles.form} onSubmit={submit} noValidate>
      {(["name", "email"] as const).map((field) => (
        <div className={styles.field} key={field}>
          <label htmlFor={`c-${field}`}>{field === "name" ? "Name" : "Email"}</label>
          <input id={`c-${field}`} name={field} type={field === "email" ? "email" : "text"} aria-invalid={!!errors[field]} />
          {errors[field] && <span className={styles.error}>{errors[field]}</span>}
        </div>
      ))}
      <div className={styles.field}>
        <label htmlFor="c-order">Order number (optional)</label>
        <input id="c-order" name="order" type="text" />
      </div>
      <div className={`${styles.field} ${styles.wide}`}>
        <label htmlFor="c-message">How can we help?</label>
        <textarea id="c-message" name="message" rows={5} aria-invalid={!!errors.message} />
        {errors.message && <span className={styles.error}>{errors.message}</span>}
      </div>
      <button type="submit" className={styles.submit}>
        Send message
      </button>
    </form>
  );
}
