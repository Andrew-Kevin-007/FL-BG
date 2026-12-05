"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import type { Identity } from "@/lib/auth/session";
import styles from "./account.module.css";

async function submit(action: string, payload: object = {}) {
  const response = await fetch(`/api/auth/${action}`, {
    method: "POST", credentials: "same-origin", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload),
  });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error || "Please try again.");
}

export function SignOut() {
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  return <div><button className={styles.textButton} disabled={busy} type="button" onClick={async () => {
    setBusy(true);
    try { await submit("logout"); window.location.reload(); }
    catch { setBusy(false); setNotice("Sign-out could not finish. Please try again."); }
  }}>Sign out</button><p role="status">{notice}</p></div>;
}

export default function AccountForm({ identity, owner = false, pendingFactor = false }: {
  identity?: Identity | null; owner?: boolean; pendingFactor?: boolean;
}) {
  const [email, setEmail] = useState("");
  const [stage, setStage] = useState(pendingFactor ? "verify" : "start");
  const [register, setRegister] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const profile = Boolean(identity && !owner);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const form = new FormData(event.currentTarget);
    setBusy(true);
    setNotice("");
    try {
      if (profile) {
        await submit("profile", { name: form.get("name") });
        setNotice("Your name has been saved.");
      } else if (stage === "verify") {
        await submit(owner ? "owner-verify" : "verify", { email, code: form.get("code") });
        window.location.reload();
      } else {
        const address = String(form.get("email") ?? "").trim();
        await submit(owner ? "owner-login" : register ? "register" : "code", { email: address, ...(owner && { password: form.get("password") }) });
        setEmail(address);
        setStage("verify");
      }
    } catch (error) {
      setNotice(error instanceof TypeError ? "Please check your connection and try again." : error instanceof Error ? error.message : "Please try again.");
    } finally { setBusy(false); }
  }

  return <div className={styles.content}>
    <h1>{owner ? "Owner sign-in" : profile ? "Your profile" : register ? "Create an account" : "Your account"}</h1>
    <p className={styles.intro}>{profile ? identity?.email : stage === "verify" ? owner ? "Enter the six-digit code from your authenticator." : `Check ${email} for your sign-in code. It can take a moment to arrive.` :
      owner ? "Sign in to manage the collection and stock." : "Use your email to sign in. We’ll send you a one-time code."}</p>
    <form onSubmit={onSubmit} className={styles.form} key={profile ? "profile" : stage}>
      {profile ? <label>Your name<input name="name" autoComplete="name" maxLength={80} defaultValue={identity?.name} /></label> :
        stage === "verify" ? <label>Verification code<input autoFocus name="code" type="text" inputMode="numeric" autoComplete="one-time-code" pattern={owner ? "[0-9]{6}" : "[0-9]{6,10}"} maxLength={owner ? 6 : 10} required /></label> :
        <><label>Email address<input name="email" type="email" autoComplete={owner ? "username" : "email"} defaultValue={email} maxLength={254} required /></label>
          {owner && <label>Password<input name="password" type="password" autoComplete="current-password" required maxLength={256} /></label>}</>}
      {register && stage === "start" && <p className={styles.note}>Your account is personal to you. Read our <Link href="/shop/help/privacy">privacy policy</Link>.</p>}
      <button type="submit" className={styles.primary} disabled={busy}>{busy ? "Please wait…" : profile ? "Save name" : stage === "verify" ? "Verify and sign in" : owner ? "Continue" : "Send a code"}</button>
      <p role="status" aria-live="polite">{notice}</p>
    </form>
    {profile ? <SignOut /> : stage === "verify" ?
      <button type="button" className={styles.textButton} onClick={() => { setStage("start"); setNotice(""); }}>Start again</button> :
      !owner && <button type="button" className={styles.textButton} onClick={() => { setRegister(!register); setNotice(""); }}>{register ? "Already have an account? Sign in" : "New to Blossom? Create an account"}</button>}
  </div>;
}
