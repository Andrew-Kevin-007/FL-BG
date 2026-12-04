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
    { title: "Our story", text: "The people and the craft behind the name.", href: "/about", cta: "Read our story" },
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
    eyebrow: "Blossom for institutions",
    headline: "Your colours. Our craft.",
    lede: "We partner with schools, colleges, sports teams and organisations to design, make and deliver everything their people wear, with the same care as our own collection.",
  },
  offerings: [
    { slug: "schools", title: "Schools", text: "Daily uniforms, house kits and blazers, cut for a full school day and a full school year." },
    { slug: "colleges", title: "Colleges", text: "Lab coats, department wear and event merchandise that stay sharp after every wash." },
    { slug: "teams", title: "Teams and clubs", text: "Match kits, training wear and supporter merchandise in your team's colours." },
    { slug: "organisations", title: "Organisations", text: "Staff uniforms and branded merchandise for companies, hospitals and events." },
    { slug: "accessories", title: "Accessories", text: "Ties, belts, socks, caps and bags, matched to every set." },
  ] satisfies Offering[],
  steps: [
    { title: "Measure", text: "We visit and measure every person, group by group." },
    { title: "Sample", text: "You approve fabric, colour and fit on a real sample before production." },
    { title: "Make", text: "Cut and stitched in our own unit, checked piece by piece." },
    { title: "Deliver", text: "Packed by name, delivered on the date we agree, and reorderable online." },
  ] satisfies Step[],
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
  intro: "When V. X. Samuel Selva Rajan opened his workshop in Dindigul, he began with school uniforms. House teams came to him for T-shirts and track pants, and the workshop took up knitting. Today, alongside those uniforms, we make shirts that leave our workrooms with a label of their own: KEECAT.",
  founders: [
    { name: "V. X. Samuel Selva Rajan", role: "Founder and proprietor", bio: "In 2012, V. X. Samuel Selva Rajan founded Blossom in Dindigul with five industrial sewing machines. Our early work was in uniforms. Orders from schools and colleges helped us grow, and making house T-shirts and track pants took us into knitting." },
  ] satisfies Founder[],
  story: [
    "From that first workshop in Dindigul, we grew to six production locations across Tamil Nadu. Today our work spans institutional clothing, sportswear, workwear and retail shirts. Schools and colleges are part of that story, alongside hospitals, industrial workplaces and service stations.",
    "Whichever name a garment carries, we want three things to hold true. It should wear well, its price should make sense to the buyer, and the person waiting for it should be able to count on the date we gave them.",
  ],
  people: {
    title: "The women behind the work",
    paragraphs: [
      "More than 145 women earn a living through Blossom, directly and indirectly. Their work reaches from our production units to the institutions and shops we supply.",
      "We run a free tailoring school in association with PMKVY–NSDC. There, women, including those who have been widowed, learn to sew garments and check the quality of the finished work.",
    ],
  },
  label: {
    title: "KEECAT, a label by Blossom",
    text: "With KEECAT, we make formal and casual shirts that people choose for themselves. Today we supply retailers across Tamil Nadu. We’re developing our online store so that, in time, someone discovering KEECAT overseas can buy directly from the people who make it.",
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
