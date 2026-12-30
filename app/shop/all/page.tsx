import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import Listing from "@/components/listing/Listing";
import { catalogConfigured, getCatalogProducts } from "@/lib/commerce/catalog";
import { pageMetadata } from "@/lib/seo";
import s from "@/components/listing/listing.module.css";

export const metadata: Metadata = pageMetadata("/shop/all", "The clothing collection",
  "Browse Blossom shirts, sportswear and workwear. Compare sizes, explore colours and save your favourites.",
  "/campaign/shirts.webp", catalogConfigured());

async function Collection() {
  if (catalogConfigured()) await connection();
  return <Listing products={await getCatalogProducts()} />;
}

export default function ShopPage() {
  return <Suspense fallback={<main id="mainContent" className={s.page}><p role="status">Opening the collection…</p></main>}><Collection /></Suspense>;
}
