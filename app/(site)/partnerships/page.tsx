import type { Metadata } from "next";
import Link from "next/link";
import CtaBand from "@/components/site/sections/CtaBand";
import FamilyBand from "@/components/site/sections/FamilyBand";
import Institutions from "@/components/site/sections/Institutions";
import Offerings from "@/components/site/sections/Offerings";
import PageHero from "@/components/site/sections/PageHero";
import Process from "@/components/site/sections/Process";
import StatsRow from "@/components/site/sections/StatsRow";
import Testimonials from "@/components/site/sections/Testimonials";
import { BRAND } from "@/lib/brand";
import { PARTNERS } from "@/lib/content/site";
import s from "@/components/site/sections/sections.module.css";

export const metadata: Metadata = {
  title: "Partnerships",
  description: `${BRAND.name} designs, makes and delivers uniforms, kits and merchandise for schools, colleges, teams and organisations.`,
  alternates: { canonical: "/partnerships" },
};

export default function PartnershipsPage() {
  const { eyebrow, headline, lede } = PARTNERS.hero;

  return (
    <main tabIndex={-1} id="mainContent" className="site-main">
      <PageHero eyebrow={eyebrow} headline={headline} lede={lede}>
        <Link href="/contact" className={s.pill}>
          Book a meeting
        </Link>
        <Link href="#process" className={`${s.pill} ${s.pillGhost}`}>
          How it works
        </Link>
      </PageHero>
      <StatsRow />
      <Offerings />
      <FamilyBand />
      <Process id="process" eyebrow="How it works" headline="Four steps. One date you can plan around." steps={PARTNERS.steps} />
      <Institutions />
      <Testimonials />
      <CtaBand headline="Let’s dress your team." cta="Book a meeting" href="/contact" />
    </main>
  );
}
