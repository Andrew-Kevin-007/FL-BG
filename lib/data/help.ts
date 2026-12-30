/** Questions about the services currently available in the shop. */
export interface Faq {
  id: string;
  topic: string;
  question: string;
  answer: string;
  link?: { href: string; label: string };
}

export const TOPICS = ["Shopping", "Delivery", "Returns", "Email updates", "Complaints"] as const;

export const FAQS: Faq[] = [
  {
    id: "measure", topic: "Shopping", question: "How can I check my shirt size?",
    answer: "Choose a shirt that fits you well. Measure it flat across the chest, down the front and along the sleeve. Compare those numbers with the garment measurements on the product page when available.",
    link: { href: "/journal#material-care", label: "See where to measure" },
  },
  {
    id: "uniforms", topic: "Shopping", question: "Can Blossom make uniforms for our school or team?",
    answer: "Yes. Tell us which garments you need, roughly how many people will wear them and when you need them. We’ll start with a sample for the first fitting.",
    link: { href: "/partnerships#process", label: "How fittings work" },
  },
  {
    id: "shirts", topic: "Shopping", question: "Where can I find Blossom’s shirts?",
    answer: "Browse the shirt collection by colour and size. Tap the heart beside a shirt to save it for later.",
    link: { href: "/shop/all?category=Shirts", label: "Browse shirts" },
  },
  {
    id: "wishlist", topic: "Shopping", question: "How is my wishlist different from my cart?",
    answer: "Save a shirt to your wishlist to find it again. Add it to your cart to keep a particular size, colour and quantity. Both lists stay in this browser. Neither reserves stock or places an order.",
  },
  {
    id: "payment", topic: "Shopping", question: "Can I place an order or pay here?",
    answer: process.env.NEXT_PUBLIC_BLOSSOM_CATALOGUE_ONLY === "1"
      ? "Online orders are closed during this preview. You can still try different sizes and colours in your cart. No payment or delivery information is collected."
      : "Open your cart to check availability and review the total before payment. Sample pieces are for preview only. For an existing order, use the seller details on your invoice.",
  },
  {
    id: "delivery", topic: "Delivery", question: "When will my garments arrive, and what will delivery cost?",
    answer: "For an online order, review the delivery charge in checkout. For a direct purchase, check the delivery date, destination and charges in your written order. Ask the seller to confirm any missing details before paying.",
    link: { href: "/shop/help/delivery-returns", label: "Delivery and returns" },
  },
  {
    id: "wrong-item", topic: "Returns", question: "I ordered a medium and received a small. What should I do?",
    answer: "Keep the invoice and tell customer care which size you ordered, what arrived and whether you want a refund or the correct item. A photograph of the size label can help identify the error.",
  },
  {
    id: "fit", topic: "Returns", question: "I received the size I ordered. Can I exchange it for a different fit?",
    answer: "Check the exchange terms offered when you purchased. If the seller supplied the agreed garment and measurements, a change of fit depends on that offer. If the label or measurements differ from what was promised, tell customer care about the discrepancy.",
  },
  {
    id: "stock", topic: "Email updates", question: "Can you email me when my shirt size is back?",
    answer: "When alerts are available for an item, use its stock-alert form and choose the unavailable size. A stock alert is separate from seasonal product emails. You can request either without opening an account.",
  },
  {
    id: "complaint", topic: "Complaints", question: "How can I follow up on a complaint?",
    answer: "Give the seller your order or invoice number, describe what happened and say how you would like it resolved. Keep your complaint reference and a copy of the correspondence. The consumer grievance section below explains how to escalate.",
  },
];
