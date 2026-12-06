"use server";

import { headers } from "next/headers";
import { limitRequest, SecurityError } from "@/lib/auth/security";
import { enquiryMailbox, requestConfirmation } from "./subscriptions";

const validEmail = (email: string) => email.length <= 254 && /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(email);

async function mailLimit(scope: string, email: string) {
  const req = { headers: await headers() };
  await limitRequest(req, `mail:${scope}:network`, 12, 600);
  await limitRequest(req, `mail:${scope}:address`, 1, 60, email);
  // Rotating networks would otherwise allow one message a minute to the same inbox all day.
  await limitRequest(req, `mail:${scope}:address-day`, 3, 86400, email);
}

function status(error: unknown) {
  return error instanceof SecurityError && error.status === 429 ? "wait" : "unavailable";
}

export async function subscribeByEmail(_previous: string, form: FormData): Promise<string> {
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  const topic = form.get("topic");
  if (!validEmail(email) || form.get("consent") !== "yes" || typeof topic !== "string" || topic.length > 150) return "invalid";
  try {
    await mailLimit("subscription", email);
    return (await requestConfirmation(email, topic)) ? "requested" : "unavailable";
  } catch (error) { return status(error); }
}

export async function sendEnquiry(_previous: string, form: FormData): Promise<string> {
  const destination = enquiryMailbox();
  if (!destination) return "unavailable";
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  const message = String(form.get("message") ?? "").trim();
  if (!validEmail(email) || message.length < 10 || message.length > 4000) return "invalid";
  try {
    await mailLimit("enquiry", email);
    const r = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST", cache: "no-store", redirect: "error", signal: AbortSignal.timeout(8000),
      headers: { "Content-Type": "application/json", "api-key": destination.key },
      body: JSON.stringify({ sender: { name: "Blossom", email: destination.sender }, to: [{ email: destination.to }],
        subject: "An enquiry from the Blossom website", replyTo: { email }, textContent: message }),
    });
    if (!r.ok) return "unavailable";
    const receipt = await r.json();
    return typeof receipt.messageId === "string" && receipt.messageId ? "sent" : "unavailable";
  } catch (error) { return status(error); }
}
