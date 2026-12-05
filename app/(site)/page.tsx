import type { Metadata } from "next";
import Explore from "@/components/site/sections/Explore";
import FeaturedProducts from "@/components/site/sections/FeaturedProducts";
import Hero from "@/components/site/sections/Hero";
import PartnersTeaser from "@/components/site/sections/PartnersTeaser";
import StoryTeaser from "@/components/site/sections/StoryTeaser";
import VisitStrip from "@/components/site/sections/VisitStrip";
import { BRAND } from "@/lib/brand";

export const metadata: Metadata = {
  title: { absolute: `${BRAND.name} | ${BRAND.tagline}` },
  description: BRAND.description,
  alternates: { canonical: "/" },
};

/** Home: a short hook. Each section is a teaser that hands off to its own page. */
export default function Home() {
  return (
    <main tabIndex={-1} id="mainContent" className="site-main">
      <Hero />
      <Explore />
      <FeaturedProducts />
      <PartnersTeaser />
      <StoryTeaser />
      <VisitStrip />
    </main>
  );
}
