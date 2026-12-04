"use client";

import { useMarket } from "./MarketProvider";
import { localizedProduct } from "@/lib/market";
import type { Product } from "@/lib/data/products";

export default function MarketPrice({ product }: { product: Product }) {
  const { market, money } = useMarket();
  return money(localizedProduct(product, market).price);
}
