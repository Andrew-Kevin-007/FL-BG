/** Store navigation, shared by the desktop mega-menu and the phone menu. Order must match the
 *  mega-menu panels in components/shell/Header.tsx. */
export interface ShopCategory {
  label: string;
  href: string;
}

export const SHOP_CATEGORIES: ShopCategory[] = [
  { label: "Category 1", href: "/shop/all" },
  { label: "Category 2", href: "/shop/all" },
  { label: "Category 3", href: "/shop/all" },
  { label: "Category 4", href: "/shop/all" },
  { label: "Category 5", href: "/shop/all" },
];
