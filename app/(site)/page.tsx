import BookMeeting from "@/components/site/sections/BookMeeting";
import Hero from "@/components/site/sections/Hero";
import Institutions from "@/components/site/sections/Institutions";
import Offerings from "@/components/site/sections/Offerings";
import ParentsBand from "@/components/site/sections/ParentsBand";
import Process from "@/components/site/sections/Process";
import Testimonials from "@/components/site/sections/Testimonials";

/** Pitch-site home: the page the uncle shows an institution. */
export default function Home() {
  return (
    <main tabIndex={-1} id="mainContent" style={{ background: "#fff", color: "var(--ink)", fontFamily: "var(--font-text)" }}>
      <Hero />
      <Offerings />
      <ParentsBand />
      <Process />
      <Institutions />
      <Testimonials />
      <BookMeeting />
    </main>
  );
}
