import { test } from "node:test";
import assert from "node:assert/strict";
import { groups, launchIssues } from "../lib/commerce/launch.mjs";

test("launch check identifies missing settings without echoing values", () => {
  const issues = launchIssues({ DATABASE_URL: "invalid-private-value", RAZORPAY_KEY_ID: "rzp_test_example" });
  assert.match(issues.join(" "), /DATABASE_URL/);
  assert.match(issues.join(" "), /RAZORPAY_KEY_ID/);
  assert.doesNotMatch(issues.join(" "), /invalid-private-value|rzp_test_example/);
});

test("launch check accepts populated settings and flags malformed delivery configuration", () => {
  const env = {};
  for (const fields of Object.values(groups)) {
    for (const name of Object.keys(fields)) env[name] = "fixture";
  }
  Object.assign(env, {
    BLOSSOM_APP_ORIGIN: "https://store.example.test",
    BLOSSOM_PUBLIC_URL: "https://store.example.test",
    BLOSSOM_TRUSTED_IP_HEADER: "x-real-ip",
    DATABASE_URL: "postgres://db.example.test/store",
    BLOSSOM_AUTH_URL: "https://auth.example.test",
    BLOSSOM_OWNER_USER_ID: "e4220b6b-9a91-460c-9de6-0123456789ab",
    UPSTASH_REDIS_REST_URL: "https://redis.example.test",
    BLOSSOM_SESSION_KEY: "aa".repeat(32), BLOSSOM_DELIVERY_KEY: "bb".repeat(32),
    BLOSSOM_CARE_EMAIL: "care@example.test", BLOSSOM_GRIEVANCE_EMAIL: "support@example.test",
    BLOSSOM_DELIVERY_FEE_PAISE: "0", BLOSSOM_DELIVERY_PINCODES: "624001, 624002",
    RAZORPAY_KEY_ID: "rzp_live_fixture", RAZORPAY_WEBHOOK_SECRET: "a".repeat(32),
    BLOSSOM_RECONCILE_SECRET: "b".repeat(32),
  });
  assert.deepEqual(launchIssues(env), []);
  for (const invalid of [
    { BLOSSOM_OWNER_USER_ID: "owner@example.test" },
    { BLOSSOM_RECONCILE_SECRET: env.RAZORPAY_WEBHOOK_SECRET },
    { NEXT_PUBLIC_BLOSSOM_CATALOGUE_ONLY: "1" },
    { BLOSSOM_OWNER_PRACTICE: "1" },
  ]) assert.equal(launchIssues({ ...env, ...invalid }).length, 1);
  env.BLOSSOM_DELIVERY_PINCODES = "624001, BAD";
  env.BLOSSOM_DELIVERY_KEY = env.BLOSSOM_SESSION_KEY;
  assert.equal(launchIssues(env).length, 2);
});
