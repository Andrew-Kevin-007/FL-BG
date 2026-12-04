"use client";

import Link from "next/link";
import { useActionState } from "react";
import { subscribeByEmail } from "@/lib/email/actions";
import s from "./emailSignup.module.css";

type Option = { topic: string; label: string };

const messages: Record<string, string> = {
  invalid: "Enter a valid email address and select the consent box.",
  unavailable: "We couldn’t complete your request. Please try again later.",
  wait: "Please wait a minute before requesting another confirmation.",
};

export default function EmailSignupForm({ options, productName }: { options: Option[]; productName?: string }) {
  const [result, submit, pending] = useActionState(subscribeByEmail, "");
  if (result === "requested") {
    return <p role="status">Check your inbox for a confirmation link to finish signing up.</p>;
  }
  return (
    <form action={submit} className={s.form}>
      {productName ? (
        <label className={s.field}>
          Unavailable size
          <select name="topic" required defaultValue="">
            <option value="" disabled>Choose a size</option>
            {options.map((option) => <option value={option.topic} key={option.topic}>{option.label}</option>)}
          </select>
        </label>
      ) : <input name="topic" type="hidden" value={options[0].topic} />}
      <label className={s.field}>
        Email address
        <input type="email" name="email" autoComplete="email" maxLength={254} required />
      </label>
      <label className={s.consent}>
        <input type="checkbox" name="consent" value="yes" required />
        <span>{productName ? `Email me when my selected size of ${productName} returns.` : "Email me about new products and seasonal collections."}</span>
      </label>
      <small>Unsubscribe in any update. <Link href="/shop/help/privacy">Privacy policy</Link></small>
      <button type="submit" disabled={pending}>{pending ? "Submitting…" : productName ? "Request stock alerts" : "Subscribe"}</button>
      {messages[result] && <p role="status">{messages[result]}</p>}
    </form>
  );
}
