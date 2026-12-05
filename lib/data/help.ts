/** Questions about the services currently available in the shop. */
export interface Faq {
  id: string;
  topic: string;
  question: string;
  answer: string;
}

export const TOPICS = ["Shopping", "Delivery", "Returns", "Email updates", "Complaints"] as const;

export const FAQS: Faq[] = [
  {
    id: "uniforms", topic: "Shopping", question: "Can Blossom make uniforms for our school or team?",
    answer: "Yes. Blossom supplies uniforms and sports kits for institutions. Open Partnerships to see the range and how fittings and samples work. When you enquire, include the garments you need, approximate quantities and your delivery date.",
  },
  {
    id: "keecat", topic: "Shopping", question: "Where can I find Blossom’s KEECAT shirts?",
    answer: "Choose Shop in the navigation to open Blossom’s retail catalogue. You can browse styles and sizes there, or use the heart on a product to keep it in your wishlist.",
  },
  {
    id: "wishlist", topic: "Shopping", question: "How is my wishlist different from my cart?",
    answer: "Save a shirt to your wishlist to find it again. Add it to your cart to keep a particular size, colour and quantity. Both lists stay in this browser. Neither reserves stock or places an order.",
  },
  {
    id: "payment", topic: "Shopping", question: "Can I place an order or pay here?",
    answer: "Open your cart and choose Review checkout. You’ll see whether your selection and destination are eligible and can review the total before payment. Sample pieces are for preview only. For a direct order, use the seller contact on your quotation or invoice.",
  },
  {
    id: "delivery", topic: "Delivery", question: "When will my garments arrive, and what will delivery cost?",
    answer: "For an online order, review the delivery charge in checkout. For a direct purchase, check the delivery date, destination and charges in your written order. Ask the seller to confirm any missing details before paying.",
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
