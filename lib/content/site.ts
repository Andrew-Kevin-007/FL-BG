/** Editorial copy. Bracketed entries stay hidden until the business approves them. */

export interface Stat {
  value: string;
  label: string;
}

export interface Offering {
  slug: string;
  title: string;
  text: string;
}

export interface Step {
  title: string;
  text: string;
}

export interface Institution {
  name: string;
  /** Uniform colours shown as a swatch (never the crest). */
  colours: [string, string];
}

export interface Testimonial {
  quote: string;
  name: string;
  role: string;
}

export interface Founder {
  name: string;
  role: string;
  bio: string;
}

/* ---------- Home ---------- */

export const HOME = {
  film: { caption: "Made to be worn.", cta: "Explore the collection", href: "/shop/all" },
  story: {
    line: "Five machines in Dindigul.",
    text: "In 2012, our first shirts went to school. Today, the same attention to a collar, a cuff and the way a sleeve sits goes into the shirts you choose for yourself.",
    cta: "Read our story",
    href: "/our-story",
  },
};

/* ---------- Partnerships ---------- */

export const PARTNERS = {
  hero: {
    headline: "Made for the people who wear your name.",
    lede: "A school shirt, a house jersey, a coat for a hospital shift. Tell us what a day in your uniform looks like.",
  },
  offeringsTitle: "What we make together.",
  uniformCaption: "School shirts, from cloth to finished collar.",
  offerings: [
    { slug: "education", title: "Schools and colleges", text: "Uniform cloth and stitched sets for everyday wear, Scout and NCC uniforms, and gowns for graduation day." },
    { slug: "sport", title: "Sport and house programmes", text: "House T-shirts, track pants and jackets with room to move." },
    { slug: "workwear", title: "Hospitals and workplaces", text: "Staff uniforms and overcoats made for a full shift." },
    { slug: "retail", title: "Retail partners", text: "Formal and casual shirts from the Blossom collection." },
  ] satisfies Offering[],
  institutionsTitle: "Lessons from the fitting room.",
  institutionalHistory: [
    "A collar should sit easily through a full day of classes. A sleeve needs room to reach across a ward. A jersey has to move with the player. These are the things we look for at a fitting.",
    "Our school-uniform work has included Jesuit and Capuchin schools and colleges, Salesian schools, and schools run by diocesan and Servite communities.",
  ],
  processTitle: "One sample before the full order.",
  processLead: "The first fitting is where a sleeve gets a little longer or a shoulder a little more room. The approved sample guides every piece that follows.",
  processCaptions: ["Cutting cloth for the first fitting.", "The finished seam, checked by hand."],
  steps: [
    { title: "Plan the order", text: "We ask how the garment needs to move, what it will be worn for and when it must be ready." },
    { title: "Try the sample", text: "Sit, reach and move in it. We agree on any changes to the cloth, colour or fit before cutting the full order." },
    { title: "Check the finished pieces", text: "We check the finished garments against the approved sample and work to the delivery date we set together." },
  ] satisfies Step[],
  enquiryTitle: "Plan a first fitting.",
  enquiryText: "Start with the garments, quantities and delivery date. Tell us what works about the current uniform and what you’d like to change.",
  family: {
    headline: "Families order online. No queues.",
    text: "Every partner gets its own page in the Blossom store. Families pick the partner, pick the size, and we deliver to their door.",
  },
};

export const STATS: Stat[] = [
  { value: "[00]", label: "Years in the trade" },
  { value: "[00]", label: "Partner institutions" },
  { value: "[00K]", label: "Pieces made every year" },
  { value: "[00]", label: "Days from order to delivery" },
];

export const INSTITUTIONS: Institution[] = [
  { name: "[Partner one]", colours: ["#1F3A68", "#F2F2F2"] },
  { name: "[Partner two]", colours: ["#7A1F2B", "#E9E4D8"] },
  { name: "[Partner three]", colours: ["#2F5D3A", "#F5F5F5"] },
  { name: "[Partner four]", colours: ["#5B5B5B", "#FFFFFF"] },
  { name: "[Partner five]", colours: ["#14213D", "#C9A227"] },
  { name: "[Partner six]", colours: ["#6B2E5F", "#F1EDEE"] },
];

export const TESTIMONIALS: Testimonial[] = [
  { quote: "[A partner's words on quality, delivery on time, and how easy the whole process was.]", name: "[Name]", role: "[Role, organisation]" },
  { quote: "[A second voice: an administrator, coach or parent on fit, durability or service.]", name: "[Name]", role: "[Role, organisation]" },
];

/* ---------- About ---------- */

export const ABOUT = {
  intro: "In 2012, V. X. Samuel Selva Rajan opened a workshop with five sewing machines. The first pieces to leave it were school uniforms. Requests for house T-shirts and track pants taught us to knit. Today our workrooms also make sportswear, workwear and everyday shirts.",
  founders: [
    { name: "V. X. Samuel Selva Rajan", role: "Founder and proprietor", bio: "In 2012, V. X. Samuel Selva Rajan founded Blossom in Dindigul with five industrial sewing machines. Our early work was in uniforms. Orders from schools and colleges helped us grow, and making house T-shirts and track pants took us into knitting." },
  ] satisfies Founder[],
  work: {
    lead: "The real fitting starts when you move.",
    text: "Reach for the top shelf. Sit down. Roll up a sleeve. We ask the people who’ll wear a uniform to try the first sample. A cuff that catches or a hem that pulls tells us where to adjust the pattern.",
  },
  people: {
    text: "In our workrooms, women turn a fitted sample into clothes for a whole school or team. At Blossom’s free tailoring school, women learn to sew a garment and inspect their own work.",
  },
  label: {
    text: "We want a shirt made in Tamil Nadu to feel at home anywhere. And as our shirts travel further, we want more people here to have the chance to learn the trade.",
  },
  stats: [
    { value: "2012", label: "Founded in Dindigul" },
    { value: "6", label: "Production locations" },
    { value: "125+", label: "Machines across our units" },
    { value: "98+", label: "Schools and colleges served" },
  ] satisfies Stat[],
  craft: [
    { title: "Institutional clothing", text: "Uniform fabrics and finished garments for schools, colleges, hospitals and workplaces." },
    { title: "Sportswear", text: "Knitted T-shirts, track pants and jackets for sports and house programmes." },
    { title: "Occasion and programme wear", text: "Convocation gowns, Scout and NCC uniforms, and the accessories that complete a uniform." },
    { title: "Retail shirts", text: "Formal and casual shirts made by Blossom." },
  ] satisfies Step[],
  invitation: "If you’re planning apparel for an institution, a programme or a retail business, we’d like to hear what you have in mind.",
};

/* ---------- Contact ---------- */

export const CONTACT = {
  headline: "Talk to Blossom.",
  lede: "Tell us about a piece you have in mind, a wardrobe for your team, or an order already on its way.",
};
