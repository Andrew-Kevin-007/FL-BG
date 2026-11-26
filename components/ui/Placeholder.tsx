/* eslint-disable @next/next/no-img-element -- placeholder is a static SVG; next/image adds nothing */
interface PlaceholderProps {
  width?: number;
  height?: number;
  className?: string;
}

/** Neutral gray block standing in for any photo. The single place images are rendered. */
export default function Placeholder({ width, height, className }: PlaceholderProps) {
  return <img src="/placeholder.svg" alt="" width={width} height={height} className={className} loading="lazy" decoding="async" />;
}
