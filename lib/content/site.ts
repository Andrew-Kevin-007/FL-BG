/** Pitch-site copy. Placeholder text marked with [brackets] is waiting on the uncle's real material.
 *  Pages read only from here, so real content drops in without touching layout. */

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

export const HERO = {
  eyebrow: "Uniforms · Sportswear · Everyday clothing",
  headline: "Uniforms your students are proud to wear.",
  lede: "We design, make and deliver school and college uniforms, from the first measurement to the last button, and every family can reorder online.",
};

export const STATS: Stat[] = [
  { value: "[00]", label: "Years making uniforms" },
  { value: "[00]", label: "Institutions supplied" },
  { value: "[00K]", label: "Pieces delivered every year" },
  { value: "[00]", label: "Days from order to delivery" },
];

export const OFFERINGS: Offering[] = [
  { slug: "uniforms", title: "School uniforms", text: "Shirts, trousers, skirts, pinafores and blazers, cut for a full school day and a full school year." },
  { slug: "sports", title: "Sports and house kits", text: "Breathable house T-shirts, track pants and team kits in your school's colours." },
  { slug: "college", title: "College and staff wear", text: "Lab coats, staff uniforms and college wear that stay sharp after every wash." },
  { slug: "accessories", title: "Accessories", text: "Ties, belts, socks and badges, matched to each uniform." },
  { slug: "everyday", title: "Everyday clothing", text: "Our own label for the whole family, sold online and in store." },
];

export const STEPS: Step[] = [
  { title: "Measure", text: "We visit the institution and measure every student, class by class." },
  { title: "Sample", text: "You approve fabric, colour and fit on a real sample before production." },
  { title: "Make", text: "Cut and stitched in our own unit, checked piece by piece." },
  { title: "Deliver", text: "Packed by class and name, delivered on the date we agree." },
];

export const INSTITUTIONS: Institution[] = [
  { name: "[Institution one]", colours: ["#1F3A68", "#F2F2F2"] },
  { name: "[Institution two]", colours: ["#7A1F2B", "#E9E4D8"] },
  { name: "[Institution three]", colours: ["#2F5D3A", "#F5F5F5"] },
  { name: "[Institution four]", colours: ["#5B5B5B", "#FFFFFF"] },
  { name: "[Institution five]", colours: ["#14213D", "#C9A227"] },
  { name: "[Institution six]", colours: ["#6B2E5F", "#F1EDEE"] },
];

export const TESTIMONIALS: Testimonial[] = [
  { quote: "[A principal's words on quality, delivery on time, and how easy the whole process was.]", name: "[Name]", role: "[Principal, institution]" },
  { quote: "[A second voice: an administrator or parent on fit, durability or service.]", name: "[Name]", role: "[Role, institution]" },
];

export const PARENTS = {
  headline: "Parents order online. No queues at school.",
  text: "Each partner institution gets its own page in our store. Families pick the school, pick the size, and we deliver to their door.",
};

export const ABOUT = {
  headline: "A family business that dresses whole schools.",
  lede: "[One paragraph: who founded the company, when, and why they started making uniforms.]",
  story: [
    "[The origin story: the first order, the first school, the first machine.]",
    "[What has grown since: the unit, the team, the institutions, the online store.]",
  ],
  values: [
    { title: "Made to last", text: "Fabric and stitching chosen for a full year of daily wear and washing." },
    { title: "On time, every time", text: "A delivery date is a promise. We plan production backwards from it." },
    { title: "One point of contact", text: "Every institution deals with one person who knows its order end to end." },
  ],
};
