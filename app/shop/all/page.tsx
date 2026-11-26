import type { Metadata } from "next";
import Listing from "@/components/listing/Listing";

export const metadata: Metadata = {
  title: "All products",
  description: "Browse every product in the Blossom store. Filter by size, colour and price.",
  alternates: { canonical: "/shop/all" },
};

export default function ShopPage() {
  return <Listing title="All products" />;
}
