import type { Metadata } from "next";
import Listing from "@/components/listing/Listing";

export const metadata: Metadata = { title: "Shop" };

export default function ShopPage() {
  return <Listing title="Shop" />;
}
