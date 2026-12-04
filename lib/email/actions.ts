"use server";

import { createHash } from "node:crypto";
import { requestConfirmation } from "./subscriptions";

// Brief, per-process duplicate protection for confirmation emails. Persisted contacts live in Brevo.
const recent = new Map<string, number>();
const COOLDOWN = 60_000;

export async function subscribeByEmail(_previous: string, form: FormData): Promise<string> {
  const raw = form.get("email");
  const email = typeof raw === "string" ? raw.trim().toLowerCase() : "";
  const topic = form.get("topic");
  if (form.get("consent") !== "yes" || typeof topic !== "string" || topic.length > 150) return "invalid";
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return "invalid";

  const now = Date.now();
  for (const [key, until] of recent) if (now >= until) recent.delete(key);
  const key = createHash("sha256").update(email).digest("hex");
  if (recent.has(key) || recent.size >= 1000) return "wait";
  recent.set(key, now + COOLDOWN);
  try {
    return (await requestConfirmation(email, topic)) ? "requested" : "unavailable";
  } catch {
    return "unavailable";
  }
}
