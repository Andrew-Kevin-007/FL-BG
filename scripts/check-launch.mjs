import { pathToFileURL } from "node:url";

const present = value => Boolean(value?.trim());
const secret = value => value.trim().length >= 32;
const key = value => /^[a-f0-9]{64}$/i.test(value);
const email = value => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
function origin(value) {
  const url = URL.parse(value);
  return url?.protocol === "https:" && !url.username && !url.password && url.pathname === "/" && !url.search && !url.hash;
}

export const groups = {
  Storefront: {
    BLOSSOM_PUBLIC_URL: origin,
    BLOSSOM_APP_ORIGIN: origin,
    BLOSSOM_TRUSTED_IP_HEADER: value => /^[a-z0-9-]+$/i.test(value),
    DATABASE_URL: value => {
      const url = URL.parse(value);
      return !!url?.hostname && ["postgres:", "postgresql:"].includes(url.protocol);
    },
  },
  Accounts: {
    BLOSSOM_AUTH_URL: origin, BLOSSOM_AUTH_PUBLISHABLE_KEY: present,
    BLOSSOM_SESSION_KEY: key, BLOSSOM_OWNER_USER_ID: present,
    UPSTASH_REDIS_REST_URL: origin, UPSTASH_REDIS_REST_TOKEN: present,
  },
  Seller: {
    BLOSSOM_LEGAL_NAME: present, BLOSSOM_PRINCIPAL_ADDRESS: present,
    BLOSSOM_CARE_EMAIL: email, BLOSSOM_CARE_PHONE: present,
    BLOSSOM_GRIEVANCE_NAME: present, BLOSSOM_GRIEVANCE_DESIGNATION: present,
    BLOSSOM_GRIEVANCE_EMAIL: email, BLOSSOM_GRIEVANCE_PHONE: present,
  },
  Delivery: {
    BLOSSOM_DELIVERY_KEY: key,
    BLOSSOM_DELIVERY_FEE_PAISE: value => /^\d{1,7}$/.test(value),
    BLOSSOM_DELIVERY_PINCODES: value => value === "*" || value.split(",").every(pin => /^[1-9]\d{5}$/.test(pin.trim())),
  },
  Payments: {
    RAZORPAY_KEY_ID: value => /^rzp_live_[A-Za-z0-9]+$/.test(value),
    RAZORPAY_KEY_SECRET: present, RAZORPAY_WEBHOOK_SECRET: secret, BLOSSOM_RECONCILE_SECRET: secret,
  },
};

export function launchIssues(env) {
  const issues = [];
  for (const [group, fields] of Object.entries(groups)) {
    const missing = Object.entries(fields).filter(([name, check]) => !check(env[name] ?? "")).map(([name]) => name);
    if (missing.length) issues.push(group + " needs " + missing.join(", "));
  }
  if (origin(env.BLOSSOM_PUBLIC_URL) && origin(env.BLOSSOM_APP_ORIGIN) &&
      new URL(env.BLOSSOM_PUBLIC_URL).origin !== new URL(env.BLOSSOM_APP_ORIGIN).origin)
    issues.push("Check the canonical and application origins. The production site expects one storefront origin.");
  if (key(env.BLOSSOM_DELIVERY_KEY) && env.BLOSSOM_DELIVERY_KEY.toLowerCase() === env.BLOSSOM_SESSION_KEY?.toLowerCase())
    issues.push("Use separate session and delivery keys.");
  if (env.VERCEL_ENV && env.VERCEL_ENV !== "production") issues.push("Preview deployments are excluded from indexing.");
  return issues;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const issues = launchIssues(process.env);
  for (const issue of issues) console.log("- " + issue);
  console.log(issues.length ? "Live configuration is incomplete." : "Required live settings passed local format checks.");
  console.log("No services were contacted. Verify migrations, schedules, sign-in, fulfilment and payment callbacks in staging.");
  process.exitCode = issues.length ? 1 : 0;
}
