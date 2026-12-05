import type { Metadata } from "next";
import BookMeeting from "@/components/site/sections/BookMeeting";

export const metadata: Metadata = {
  title: "Contact",
  description: "Contact Blossom about a garment, a retail order or a uniform partnership. Find meeting and customer care details.",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  return (
    <main tabIndex={-1} id="mainContent" className="site-main">
      <BookMeeting />
    </main>
  );
}
