import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import Listing from "@/components/listing/Listing";
import { catalogConfigured, getCatalogProducts } from "@/lib/commerce/catalog";
import { publicOrigin } from "@/lib/seo";
import s from "@/components/listing/listing.module.css";

export const metadata: Metadata = {
  title: "The clothing collection",
  description: "Browse Blossom shirts, sportswear and workwear. Explore colours, compare sizes and save the pieces you return to.",
  alternates: publicOrigin ? { canonical: "/shop/all" } : undefined,
  robots: { index: Boolean(publicOrigin && catalogConfigured()), follow: true },
};

async function Collection() {
  await connection();
  return <Listing products={await getCatalogProducts()} />;
}

export default function ShopPage() {
  return <Suspense fallback={<main id="mainContent" className={s.page}><p role="status">Opening the collection…</p></main>}><Collection /></Suspense>;
}
