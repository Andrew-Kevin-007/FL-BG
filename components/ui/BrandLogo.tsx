import Image from "next/image";
import { BRAND } from "@/lib/brand";

export default function BrandLogo() {
  return (
    <Image
      src="/blossom-logo.svg"
      alt={BRAND.name}
      width={437}
      height={237}
      unoptimized
      loading="eager"
      style={{ display: "block", width: "100%", height: "auto" }}
    />
  );
}
