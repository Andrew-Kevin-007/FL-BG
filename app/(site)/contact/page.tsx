import { pageMetadata } from "@/lib/seo";
import BookMeeting from "@/components/site/sections/BookMeeting";

export const metadata = pageMetadata("/contact", "Contact and enquiries",
  "Find help with garment measurements, delivery, returns and uniform enquiries from Blossom in Dindigul.", "/campaign/cloth.webp");

export default function ContactPage() {
  return (
    <main tabIndex={-1} id="mainContent" className="site-main">
      <BookMeeting />
    </main>
  );
}
