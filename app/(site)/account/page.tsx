import type { Metadata } from "next";
import { Suspense } from "react";
import AccessPanel from "@/components/account/AccessPanel";

export const metadata: Metadata = { title: "Your account", robots: { index: false, follow: false } };

export default function AccountPage() {
  return <Suspense fallback={<main aria-busy="true">Opening your account…</main>}><AccessPanel /></Suspense>;
}
