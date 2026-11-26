import type { Metadata, Viewport } from "next";
import Behaviors from "@/components/shell/Behaviors";
import Footer from "@/components/shell/Footer";
import Header from "@/components/shell/Header";
import Portal from "@/components/shell/Portal";
import TopBar from "@/components/shell/TopBar";
import "@/styles/fonts.css";
import "@/styles/scraped.css";
import "@/styles/reconstructed.css";
import "@/styles/interactions.css";
import "@/styles/listing.css";
import "@/styles/utilities.css";

export const metadata: Metadata = {
  title: { default: "Your Brand", template: "%s | Your Brand" },
  description: "Your brand description goes here.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  themeColor: "#111111",
};

/** Shared shell: header, announcement bar and footer wrap every page. */
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <div id="app">
          <div className="css-9w0r0v">
            <div className="css-1c8qrwx">
              <Header />
              <TopBar />
              {children}
            </div>
            <Footer />
          </div>
        </div>
        <Portal />
        <Behaviors />
      </body>
    </html>
  );
}
