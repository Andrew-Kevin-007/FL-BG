/** Site copy. Text in [brackets] waits on the uncle's real material; everything else is brand voice
 *  and can be edited freely. Pages read only from here, so content changes never touch layout. */

export interface Stat {
  value: string;
  label: string;
}

export interface Tile {
  title: string;
  text: string;
  href: string;
  cta: string;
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

/* ---------- Home: a short hook that sends people to every other page ---------- */

export const HOME = {
  hero: {
    eyebrow: "Blossom",
    headline: "Made to be worn.",
    lede: "Everyday clothing with honest fabric and clean cuts, and the kit trusted by the schools, teams and organisations that wear our name.",
  },
  explore: [
    { title: "The collection", text: "Everyday wear for the whole family.", href: "/shop", cta: "Shop now" },
    { title: "Partnerships", text: "Kit and uniforms for institutions and teams.", href: "/partnerships", cta: "Partner with us" },
    { title: "Our story", text: "The people and the craft behind the name.", href: "/our-story", cta: "Read our story" },
  ] satisfies Tile[],
  featured: { headline: "New in the store", cta: "View all" },
  partners: {
    eyebrow: "Blossom for institutions",
    headline: "Worn by the teams and institutions we partner with.",
    text: "From the first measurement to delivery day, we make uniforms and kits in each partner's colours and carry them in our store, so every family can reorder in a few taps.",
    cta: "Explore partnerships",
  },
  story: {
    eyebrow: "Our story",
    headline: "[A family business, built one stitch at a time.]",
    text: "[Two lines on where Blossom began and what it stands for today.]",
    cta: "Meet the people behind Blossom",
  },
  visit: {
    headline: "Come and see us.",
    text: "Visit the store, call us, or book a time to talk about an order for your institution.",
  },
};

/* ---------- Partnerships ---------- */

export const PARTNERS = {
  hero: {
    headline: "Made for the people who wear your name.",
    lede: "We make uniforms, team kits and workwear in Tamil Nadu. At every fitting, we look for the small things we can do better, from the ease of a sleeve to the way a collar sits. We want that care to travel beyond India with the clothes we make.",
  },
  offeringsTitle: "Cloth for the days we share.",
  uniformCaption: "Uniform cloth and stitched garments.",
  offerings: [
    { slug: "education", title: "Schools and colleges", text: "Uniform cloth and stitched sets for everyday wear, Scout and NCC uniforms, and gowns for graduation day." },
    { slug: "sport", title: "Sport and house programmes", text: "House T-shirts, track pants and jackets with room to move." },
    { slug: "workwear", title: "Hospitals and workplaces", text: "Staff uniforms and overcoats made for a full shift." },
    { slug: "retail", title: "Retail partners", text: "Formal and casual shirts from KEECAT, a label by Blossom." },
  ] satisfies Offering[],
  institutionsTitle: "What our partners teach us.",
  institutionalHistory: [
    "Years of making for schools, hospitals and businesses have sharpened our sense of what a garment owes its wearer. It should allow someone to move freely and hold its shape through repeated wear. What we learn from each partner goes into the next piece we make.",
    "Our school-uniform work has included Jesuit and Capuchin schools and colleges, Salesian schools, and schools run by diocesan and Servite communities.",
  ],
  processTitle: "The first piece sets the measure.",
  processLead: "A sample gives everyone something real to judge. This is where we can question a proportion, refine a seam and agree on the piece the full order will follow.",
  processCaptions: ["Cutting cloth for the first fitting.", "The finished seam, checked by hand."],
  steps: [
    { title: "Read the brief", text: "We ask how the garment needs to move, what it will be worn for and when it must be ready." },
    { title: "Refine the fit", text: "Try the sample in motion. We agree on any changes to the cloth, colour or fit before cutting the full order." },
    { title: "Hold to what we agreed", text: "We check the finished garments against the approved sample and work to the delivery date we set together." },
  ] satisfies Step[],
  enquiryTitle: "There’s more we could make together.",
  enquiryText: "Tell us who you’re dressing and what you’d like to improve about the clothes they wear today.",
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
  intro: "Blossom began in a small Dindigul workshop, where V. X. Samuel Selva Rajan started making uniforms in 2012. Today the cloth leaving our workrooms takes many shapes. It becomes workwear for a long shift, a kit for the playing field or a shirt that carries our own label, KEECAT.",
  founders: [
    { name: "V. X. Samuel Selva Rajan", role: "Founder and proprietor", bio: "In 2012, V. X. Samuel Selva Rajan founded Blossom in Dindigul with five industrial sewing machines. Our early work was in uniforms. Orders from schools and colleges helped us grow, and making house T-shirts and track pants took us into knitting." },
  ] satisfies Founder[],
  work: {
    lead: "We think of cloth in motion.",
    text: "A sleeve has to follow an arm as it reaches. A collar has to sit comfortably through a long day. We make a sample for each institutional order so the people who will wear it can feel how it fits before we cut the rest.",
  },
  people: {
    text: "The women in our workrooms turn a fitted sample into clothes people wear day after day. At Blossom’s free tailoring school, women learn to sew a garment and look closely at the piece they’ve made.",
  },
  label: {
    text: "We want a shirt made in Tamil Nadu to feel at home anywhere. As we work to bring KEECAT beyond India, we want that growth to give more people here a chance to learn the trade.",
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
    { title: "Retail shirts", text: "Formal and casual shirts made by Blossom under the KEECAT label." },
  ] satisfies Step[],
  invitation: "If you’re planning apparel for an institution, a programme or a retail business, we’d like to hear what you have in mind.",
};

/* ---------- Contact ---------- */

export const CONTACT = {
  headline: "Let’s talk.",
  lede: "Questions about an order, a partnership, or our store? Book a time, call, or drop by.",
  hours: "[Mon–Sat, 10am–8pm]",
};
