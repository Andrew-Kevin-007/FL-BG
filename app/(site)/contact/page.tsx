import type { Metadata } from "next";
import BookMeeting from "@/components/site/sections/BookMeeting";
import { BRAND } from "@/lib/brand";

export const metadata: Metadata = {
  title: "Contact",
  description: `Book a meeting with ${BRAND.name}, call or WhatsApp us, or visit us in ${BRAND.city}.`,
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  return (
    <main tabIndex={-1} id="mainContent" className="site-main">
      <BookMeeting />
    </main>
  );
}
