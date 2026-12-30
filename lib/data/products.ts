export const SWATCHES = {
  White: "#ffffff", Black: "#191919", Grey: "#898987", Ivory: "#f0e8d9", Blue: "#a7bfd8",
  Navy: "#192639", Burgundy: "#702532", Olive: "#666445", Indigo: "#374559", Sage: "#a9ae9b",
  Khaki: "#af936d", Green: "#1f4837", Rust: "#a8442f", Pink: "#e0b7b3", Charcoal: "#39393a",
  Red: "#b42522", Brown: "#684633", Beige: "#c6b5a0", Yellow: "#e2bc46", Orange: "#d8753d",
} as const;
export type Colour = keyof typeof SWATCHES;
export type Photo = { src: string; colour?: Colour };
export type Size = "XS" | "S" | "M" | "L" | "XL" | "XXL";

export interface Product {
  slug: string;
  name: string;
  subtitle: string;
  category: string;
  price: number;
  mrp?: number;
  isNew: boolean;
  colours: Colour[];
  sizes: Size[];
  /** Live inventory specifies exactly which size and colour pairs can be ordered. */
  availableVariants?: { size: Size; colour: Colour }[];
  preview?: boolean;
  photos?: Photo[];
  fabric?: string;
  fit?: string;
}

export const CATEGORIES = ["Shirts", "Sportswear", "Workwear"] as const;
export const COLOURS = Object.keys(SWATCHES) as Colour[];
export const SIZES: Size[] = ["XS", "S", "M", "L", "XL", "XXL"];

export function isAvailable(product: Product, colour: string, size: string) {
  if (product.availableVariants) {
    return product.availableVariants.some((variant) => variant.colour === colour && variant.size === size);
  }
  return product.colours.some((value) => value === colour) && product.sizes.some((value) => value === size);
}

// The sample catalogue is never used as the source of stock or pricing for checkout.
const pieces = [
  ["The Day Shirt", "Ivory", "day-shirt", "A shirt for the early train and the long way home.", "collar"],
  ["The House T-Shirt", "Burgundy", "sport1", "For the voices at the touchline and the team on the field.", "sportswear"],
  ["The Studio Jacket", "Indigo", "work1", "For the hours spent making something by hand.", "workwear"],
  ["The Sunday Shirt", "Blue", "shirt2", "Breakfast runs late. The shirt stays on.", "shirts"],
  ["The Track Pant", "Charcoal", "sport2", "For the walk to training and the quiet laps afterward."],
  ["The Workshop Coat", "Khaki", "work2", "A layer for the space between the drawing board and the bench."],
  ["The Evening Shirt", "Navy", "shirt3", "The last appointment gives way to a table for two."],
  ["The Warm-up Pullover", "Grey", "sport3", "For the mornings when the field is still empty."],
  ["The Teaching Shirt", "Olive", "work3", "For a day at the board, with a little chalk left on the cuff."],
  ["The Everyday Overshirt", "Sage", "shirt4", "A familiar choice, pulled from the rail again."],
  ["The Team T-Shirt", "White", "sport4", "For the few minutes in the circle before a match."],
  ["The Service Shirt", "Grey", "work4", "For the first welcome at the door and the last table of the night."],
  ["The Weekend Polo", "White", "shirt5", "An open diary and a shirt for wherever the day goes."],
  ["The Training Jacket", "Navy", "sport5", "For the journey home when the floodlights go out."],
  ["The Practice Coat", "Ivory", "work5", "For mornings that begin with a round of introductions."],
  ["The Travel Shirt", "Pink", "shirt6", "For the first coffee in a city you have yet to learn."],
  ["The Match Polo", "Green", "sport6", "For the warm-up, the whistle and the walk home."],
  ["The Counter Shirt", "Rust", "work6", "For the familiar faces on either side of the counter."],
] as const;

const PRICES = [2495, 1495, 4495, 2995, 1995, 3995];

export const PRODUCTS: Product[] = pieces.map(([name, colour, photo, subtitle, detail], index) => ({
  slug: `product-${String(index + 1).padStart(2, "0")}`, name, subtitle, preview: true,
  category: CATEGORIES[index % CATEGORIES.length],
  price: PRICES[index % PRICES.length], mrp: index === 6 ? 3495 : undefined,
  isNew: index < 4, colours: [colour],
  photos: [{ src: `/preview/${photo}.webp` }, ...(detail ? [{ src: `/campaign/${detail}.webp` }] : [])],
  sizes: SIZES.filter((_, sizeIndex) => (sizeIndex + index) % 4 !== 0),
}));

export function photosFor(product: Product, colour?: string) {
  const photos = product.photos ?? [];
  const selected = photos.filter(photo => photo.colour === colour);
  return colour ? [...selected, ...photos.filter(photo => !photo.colour)] : photos;
}

export const getProduct = (slug: string) => PRODUCTS.find((product) => product.slug === slug);
export const getNewProducts = (limit: number) => PRODUCTS.filter(({ isNew }) => isNew).slice(0, limit);
export const discountPercent = (product: Product) => product.mrp ? Math.round((1 - product.price / product.mrp) * 100) : 0;
