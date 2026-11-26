import OrganizationJsonLd from "@/components/site/OrganizationJsonLd";
import SiteFooter from "@/components/site/SiteFooter";
import SiteHeader from "@/components/site/SiteHeader";

/** Site shell (home, partnerships, about, contact). No cart, no prices in the header. */
export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <OrganizationJsonLd />
      <SiteHeader />
      {children}
      <SiteFooter />
    </>
  );
}
