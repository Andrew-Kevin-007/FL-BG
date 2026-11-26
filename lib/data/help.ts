/** Customer-care content. Replace the copy; the structure (topics -> questions) drives the page. */
export interface Faq {
  id: string;
  topic: string;
  question: string;
  answer: string;
}

export const TOPICS = ["Orders", "Shipping", "Returns", "Payments", "Sizing", "Account"] as const;

const ANSWER = "Replace this with the real answer. Keep it short, specific and free of jargon, and link to the next step if there is one.";

export const FAQS: Faq[] = [
  { id: "o1", topic: "Orders", question: "How do I track my order?", answer: ANSWER },
  { id: "o2", topic: "Orders", question: "Can I change or cancel an order?", answer: ANSWER },
  { id: "s1", topic: "Shipping", question: "How long does delivery take?", answer: ANSWER },
  { id: "s2", topic: "Shipping", question: "Do you ship internationally?", answer: ANSWER },
  { id: "r1", topic: "Returns", question: "What is your returns policy?", answer: ANSWER },
  { id: "r2", topic: "Returns", question: "How do I start a return or exchange?", answer: ANSWER },
  { id: "p1", topic: "Payments", question: "Which payment methods do you accept?", answer: ANSWER },
  { id: "p2", topic: "Payments", question: "When will I be charged?", answer: ANSWER },
  { id: "z1", topic: "Sizing", question: "How do I find my size?", answer: ANSWER },
  { id: "a1", topic: "Account", question: "How do I reset my password?", answer: ANSWER },
];
