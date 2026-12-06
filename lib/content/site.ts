/** Site copy. Text in [brackets] waits on the uncle's real material; everything else is brand voice
 *  and can be edited freely. Pages read only from here, so content changes never touch layout. */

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

/** A photograph slot. Leave `src` empty (or omit it) and the page shows a tonal cloth panel instead.
 *  To add a photo: put it in /public/home/ and set src to "/home/<file>". */
export interface MediaSlot {
  src?: string;
  alt: string;
}

export interface HomeLink {
  caption: string;
  cta: string;
  href: string;
  media: MediaSlot;
}

/** Homepage: Almada-style rhythm of full-bleed 50/50 splits and quiet product rows, one white ground.
 *  Brand and shopping only; the story lives on /our-story. */
export const HOME = {
  // Rule for this block: every caption and every call to action is used once, nowhere else on the page.
  title: "Blossom: shirts, sportswear and workwear",
  notice: "Delivering within India. Sizes XS to XXL.",
  /** The opening film. The clip itself is set by NEXT_PUBLIC_BLOSSOM_HOME_FILM (see README). */
  film: { caption: "Made to be worn.", cta: "Explore the collection", href: "/shop/all" },
  splits: [
    [
      { caption: "Shirts", cta: "Find your fit", href: "/shop/all?category=Shirts",
        media: { alt: "A Blossom shirt, buttoned to the collar." } },
      { caption: "Workwear", cta: "See the layers", href: "/shop/all?category=Workwear",
        media: { alt: "A Blossom coat on the hanger." } },
    ],
  ] satisfies HomeLink[][],
  /** A section of its own: one full-width photograph, a door to sportswear. */
  motion: { caption: "Moves with you", cta: "Shop sportswear", href: "/shop/all?category=Sportswear",
    media: { alt: "A Blossom track jacket, mid-stride." } } satisfies HomeLink,
  /** A section of its own: a contained photograph beside a short door to Our Story. */
  story: {
    caption: "Our story",
    line: "The hands behind every seam.",
    cta: "Meet the makers",
    href: "/our-story",
    media: { alt: "Hands guiding cloth through a sewing machine." } as MediaSlot,
  },
  /** Product rows: a title, one plain line, and a link. */
  rows: [
    { title: "Just arrived", text: "The newest pieces from the collection.", cta: "View all", href: "/shop/all" },
    { title: "Sportswear", text: "Knits and layers for training days and the walk home.", cta: "The full range",
      href: "/shop/all?category=Sportswear", category: "Sportswear" },
  ] as { title: string; text: string; cta: string; href: string; category?: string }[],
};

/* ---------- Partnerships ---------- */

export const PARTNERS = {
  hero: {
    headline: "Made for the people who wear your name.",
    lede: "A uniform belongs to everyone who wears it. We begin with their working day, then cut, fit and refine a piece around it.",
  },
  offeringsTitle: "Cloth for the days we share.",
  uniformCaption: "Uniform cloth and stitched garments.",
  offerings: [
    { slug: "education", title: "Schools and colleges", text: "Uniform cloth and stitched sets for everyday wear, Scout and NCC uniforms, and gowns for graduation day." },
    { slug: "sport", title: "Sport and house programmes", text: "House T-shirts, track pants and jackets with room to move." },
    { slug: "workwear", title: "Hospitals and workplaces", text: "Staff uniforms and overcoats made for a full shift." },
    { slug: "retail", title: "Retail partners", text: "Formal and casual shirts from the Blossom collection." },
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
  intro: "Blossom began in a small Dindigul workshop, where V. X. Samuel Selva Rajan started making uniforms in 2012. Today the cloth leaving our workrooms takes many shapes. It becomes workwear for a long shift, a kit for the playing field or a shirt for everyday wear.",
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
    text: "We want a shirt made in Tamil Nadu to feel at home anywhere. As we work to bring Blossom beyond India, we want that growth to give more people here a chance to learn the trade.",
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
  headline: "Write to Blossom.",
  lede: "Tell us about a piece you have in mind, a wardrobe for your team, or an order already on its way.",
};
