import Behaviors from "@/components/shell/Behaviors";
import Header from "@/components/shell/Header";
import Portal from "@/components/shell/Portal";
import TopBar from "@/components/shell/TopBar";
import SiteFooter from "@/components/site/SiteFooter";

/** Store shell: header with mega-menu, announcement bar, footer and the interactive behaviours. */
export default function ShopLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <div id="app">
        <div className="css-9w0r0v">
          <div className="css-1c8qrwx">
            <Header />
            <TopBar />
            {children}
          </div>
          <SiteFooter />
        </div>
      </div>
      <Portal />
      <Behaviors />
    </>
  );
}
