import Banners from "@/components/home/Banners";
import Featured from "@/components/home/Featured";
import Hero from "@/components/home/Hero";
import HomeBehaviors from "@/components/home/HomeBehaviors";
import ShelfDivider from "@/components/home/ShelfDivider";
import ShopBySport from "@/components/home/ShopBySport";
import TravelEssentials from "@/components/home/TravelEssentials";
import Trending from "@/components/home/Trending";

export default function Home() {
  return (
    <main tabIndex={-1} id="mainContent" className="css-gbdqd8">
      <h1 className="visually-hidden">Blossom store</h1>
      <Hero />
      <div>
        <Featured />
        <Trending />
        <TravelEssentials />
        <ShopBySport />
        <ShelfDivider />
      </div>
      <div className="css-0" />
      <Banners />
      <HomeBehaviors />
    </main>
  );
}
