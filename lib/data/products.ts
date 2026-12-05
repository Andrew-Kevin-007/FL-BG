export type Colour = "White" | "Black" | "Grey";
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
}

export const CATEGORIES = ["Shirts", "Sportswear", "Workwear"] as const;
export const COLOURS: Colour[] = ["White", "Black", "Grey"];
export const SIZES: Size[] = ["XS", "S", "M", "L", "XL", "XXL"];

export function isAvailable(product: Product, colour: string, size: string) {
  if (product.availableVariants) {
    return product.availableVariants.some((variant) => variant.colour === colour && variant.size === size);
  }
  return product.colours.some((value) => value === colour) && product.sizes.some((value) => value === size);
}

// Editorial previews keep the original IDs for previously saved baskets. Live stock comes from the commerce catalogue.
const styles = [
  ["The Day Shirt", "A shirt for the early train and the long way home."],
  ["The House T-Shirt", "For the voices at the touchline and the team on the field."],
  ["The Studio Shirt", "For the hours spent making something by hand."],
  ["The Sunday Shirt", "Breakfast runs late. The shirt stays on."],
  ["The Track Pant", "For the walk to training and the quiet laps afterward."],
  ["The Workshop Coat", "A layer for the space between the drawing board and the bench."],
  ["The Evening Shirt", "The last appointment gives way to a table for two."],
  ["The Practice T-Shirt", "For the mornings when the field is still empty."],
  ["The Teaching Coat", "For a day at the board, with a little chalk left on the cuff."],
  ["The Everyday Shirt", "A familiar choice, pulled from the rail again."],
  ["The Team T-Shirt", "For the few minutes in the circle before a match."],
  ["The Service Shirt", "For the first welcome at the door and the last table of the night."],
  ["The Desk Shirt", "A quiet presence at the morning meeting."],
  ["The Training Jacket", "For the journey home when the floodlights go out."],
  ["The Practice Coat", "For mornings that begin with a round of introductions."],
  ["The Weekend Shirt", "An open diary and a shirt for wherever the day goes."],
  ["The Match T-Shirt", "From the warm-up to the whistle."],
  ["The Counter Shirt", "For the familiar faces on either side of the counter."],
  ["The Travel Shirt", "For the first coffee in a city you have yet to learn."],
  ["The Court T-Shirt", "For the chalk lines, the changing ends, the next serve."],
  ["The Floor Shirt", "For a team that knows the room by heart."],
  ["The Late Lunch Shirt", "A shirt for the seat by the window."],
  ["The Relay T-Shirt", "For the stretch of track you run together."],
  ["The Shift Shirt", "For the morning handover and the work that follows."],
] as const;

const PRICES = [2495, 3995, 4995, 5995, 6495, 7995, 8995, 9995, 11495, 12995, 14995, 18395];
const DISCOUNTS = [0, 0, 10, 0, 20, 0, 15, 0, 30, 0, 0, 25];

export const PRODUCTS: Product[] = styles.map(([name, subtitle], index) => {
  const base = PRICES[index % PRICES.length] + Math.floor(index / PRICES.length) * 500;
  const discount = DISCOUNTS[(index * 5) % DISCOUNTS.length];
  return {
    slug: `product-${String(index + 1).padStart(2, "0")}`, name, subtitle, preview: true,
    category: CATEGORIES[index % CATEGORIES.length],
    price: Math.round(base * (1 - discount / 100)), mrp: discount ? base : undefined,
    isNew: index % 3 === 0,
    colours: Array.from({ length: (index % 3) + 1 }, (_, offset) => COLOURS[(index + offset) % COLOURS.length]),
    sizes: SIZES.filter((_, sizeIndex) => (sizeIndex + index) % 4 !== 0),
  };
});

export const getProduct = (slug: string) => PRODUCTS.find((product) => product.slug === slug);
export const getNewProducts = (limit: number) => PRODUCTS.filter(({ isNew }) => isNew).slice(0, limit);
export const discountPercent = (product: Product) => product.mrp ? Math.round((1 - product.price / product.mrp) * 100) : 0;
