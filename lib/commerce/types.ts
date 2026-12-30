import type { Colour, Size, Photo } from "@/lib/data/products";

export interface AdminVariant {
  size: Size;
  colour: Colour;
  onHand: number;
  reserved: number;
}
export interface AdminProduct {
  draft?: boolean;
  slug: string;
  name: string;
  subtitle: string;
  category: string;
  isNew: boolean;
  price: number;
  salePrice: number | null;
  saleStart: string | null;
  saleEnd: string | null;
  lowStockThreshold: number;
  photos?: Photo[];
  fabric?: string;
  fit?: string;
  version: number;
  variants: AdminVariant[];
}
export interface Delivery {
  name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
}
export interface OrderLine {
  slug: string;
  size: string;
  colour: string;
  qty: number;
  name: string;
  unit: number;
}
export interface Order {
  id: string;
  attempt_hash: string;
  fingerprint: string;
  state: "pending" | "paid" | "expired" | "review";
  items: OrderLine[];
  delivery: string;
  total: number;
  shipping: number;
  link_id: string | null;
  link_url: string | null;
  expires_at: Date;
  created_at: Date;
}
