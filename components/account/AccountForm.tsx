"use client";

import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import Link from "next/link";
import type { Identity } from "@/lib/auth/session";
import styles from "./account.module.css";

async function submit(action: string, payload: object = {}) {
  const response = await fetch(`/api/auth/${action}`, {
    method: "POST", credentials: "same-origin", cache: "no-store", redirect: "error", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload),
  });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error || "Please try again.");
}

// Remove the desk from an expired tab even if the network is offline.
export function OwnerSessionGuard({ expiresAt, children }: { expiresAt: number; children: ReactNode }) {
  const [locked, setLocked] = useState(false);
  const [ending, setEnding] = useState(false);
  useEffect(() => {
    function lock() { setLocked(true); }
    if (locked) return;
    let checking = false;
    let stopped = false;
    async function checkAccess() {
      if (Date.now() >= expiresAt) return lock();
      if (document.hidden || checking) return;
      checking = true;
      try {
        const response = await fetch("/api/auth/owner-status", {
          credentials: "same-origin", cache: "no-store", redirect: "error", signal: AbortSignal.timeout(15000),
        });
        if (!stopped && (!response.ok || (await response.json()).ok !== true)) lock();
      } catch {
        if (!stopped) lock();
      } finally {
        checking = false;
      }
    }
    function restore(event: PageTransitionEvent) { if (event.persisted) lock(); }
    const timer = window.setTimeout(lock, Math.max(0, expiresAt - Date.now()));
    const warning = window.setTimeout(() => setEnding(true), Math.max(0, expiresAt - Date.now() - 120_000));
    const interval = window.setInterval(checkAccess, 60_000);
    const channel = typeof BroadcastChannel === "function" ? new BroadcastChannel("blossom-auth") : null;
    channel?.addEventListener("message", lock);
    window.addEventListener("pageshow", restore);
    document.addEventListener("visibilitychange", checkAccess);
    return () => {
      stopped = true;
      window.clearTimeout(timer);
      window.clearTimeout(warning);
      window.clearInterval(interval);
      channel?.close();
      window.removeEventListener("pageshow", restore);
      document.removeEventListener("visibilitychange", checkAccess);
    };
  }, [expiresAt, locked]);
  if (!locked) return <>
    {ending && <p className={styles.warning} role="alert">Less than two minutes left. Save your work before the desk locks.</p>}
    {children}
  </>;
  return <main id="mainContent" className={styles.page}>
    <h1>Collection desk locked</h1>
    <p>Check your connection and reopen the desk. You may need to sign in again.</p>
    <button className={styles.primary} onClick={() => window.location.reload()}>Reopen desk</button>
  </main>;
}

function notifyTabs() {
  if (typeof BroadcastChannel !== "function") return;
  const channel = new BroadcastChannel("blossom-auth");
  channel.postMessage("session-changed");
  channel.close();
}

export function SignOut({ unsaved, onSignedOut }: { unsaved?: boolean; onSignedOut?: () => void }) {
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  return <div><button className={styles.textButton} disabled={busy} type="button" onClick={async () => {
    if (unsaved && !window.confirm("Sign out and discard your unsaved changes?")) return;
    setBusy(true);
    try { await submit("logout"); onSignedOut?.(); notifyTabs(); window.location.reload(); }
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

  async function startAgain() {
    if (busy) return;
    setBusy(true);
    setNotice("");
    try {
      if (owner) await submit("logout");
      setStage("start");
    } catch {
      setNotice("Unable to restart sign-in. Please try again.");
    } finally { setBusy(false); }
  }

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
        notifyTabs();
        window.location.reload();
      } else {
        const address = String(form.get("email") ?? "").trim();
        await submit(owner ? "owner-login" : register ? "register" : "code", { email: address, ...(owner && { password: form.get("password") }) });
        if (owner) notifyTabs();
        setEmail(address);
        setStage("verify");
      }
    } catch (error) {
      setNotice(error instanceof TypeError ? "Please check your connection and try again." : error instanceof Error ? error.message : "Please try again.");
    } finally { setBusy(false); }
  }

  return <div className={styles.content}>
    <h1>{owner ? "Owner sign-in" : profile ? "Your profile" : register ? "Create an account" : "Your account"}</h1>
    <p className={styles.intro}>{profile ? identity?.email : stage === "verify" ? owner ? "Enter the six-digit code from your authenticator app. This sign-in expires after five minutes." : `Check ${email} for your sign-in code. It can take a moment to arrive.` :
      owner ? "Sign in with your password, then confirm a code from your authenticator app." : "Use your email to sign in. We’ll send you a one-time code."}</p>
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
      <button type="button" className={styles.textButton} disabled={busy} onClick={startAgain}>Start again</button> :
      !owner && <button type="button" className={styles.textButton} disabled={busy} onClick={() => { setRegister(!register); setNotice(""); }}>{register ? "Already have an account? Sign in" : "New to Blossom? Create an account"}</button>}
  </div>;
}
