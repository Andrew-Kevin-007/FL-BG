import type { Metadata } from "next";
import { Suspense } from "react";
import AccessPanel from "@/components/account/AccessPanel";

export const metadata: Metadata = { title: "Owner access", robots: { index: false, follow: false } };

export default function AdminPage() {
  return <Suspense fallback={<main aria-busy="true">Opening owner access…</main>}><AccessPanel owner /></Suspense>;
}
