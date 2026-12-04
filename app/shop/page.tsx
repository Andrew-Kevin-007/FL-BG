import type { Metadata } from "next";
import Banners from "@/components/home/Banners";
import Featured from "@/components/home/Featured";
import Hero from "@/components/home/Hero";
import HomeBehaviors from "@/components/home/HomeBehaviors";
import ShelfDivider from "@/components/home/ShelfDivider";
import ShopBySport from "@/components/home/ShopBySport";
import FeaturedProducts from "@/components/site/sections/FeaturedProducts";
import Trending from "@/components/home/Trending";
import { BRAND } from "@/lib/brand";

export const metadata: Metadata = {
  title: "Shop",
  description: `Shop the ${BRAND.name} collection online: everyday clothing, uniforms and kits, delivered to your door.`,
  alternates: { canonical: "/shop" },
};

export default function Home() {
  return (
    <main tabIndex={-1} id="mainContent" className="css-gbdqd8">
      <h1 className="visually-hidden">Blossom store</h1>
      <Hero />
      <div>
        <Featured />
        <Trending />
        <FeaturedProducts />
        <ShopBySport />
        <ShelfDivider />
      </div>
      <div className="css-0" />
      <Banners />
      <HomeBehaviors />
    </main>
  );
}
