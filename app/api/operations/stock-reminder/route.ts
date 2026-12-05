import { createHash, randomUUID, timingSafeEqual } from "node:crypto";
import { inventory } from "@/lib/commerce/admin";
import { privateHeaders, redis, SecurityError, securityResponse, unavailable } from "@/lib/auth/security";

const hash = (text: string) => createHash("sha256").update(text).digest();
const result = (status: string) => Response.json({ status }, { headers: privateHeaders });
const escapeHtml = (value: string) => value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");

export async function POST(request: Request) {
  try {
    const secret = process.env.BLOSSOM_STOCK_REMINDER_SECRET;
    const bearer = request.headers.get("authorization") ?? "";
    if (!secret || secret.length < 32 || !timingSafeEqual(hash(bearer), hash("Bearer " + secret))) {
      throw new SecurityError(401, "Scheduler authentication is required.");
    }
    const sender = process.env.BLOSSOM_MAIL_SENDER;
    const recipient = process.env.BLOSSOM_STOCK_ALERT_EMAIL;
    const apiKey = process.env.BREVO_API_KEY;
    if (!sender || !recipient || !apiKey) throw unavailable();
    const day = new Date().toISOString().slice(0, 10);
    const key = "blossom:stock-reminder:" + day;
    if (await redis(["GET", key]) === "sent") return result("already-sent");
    const { alerts } = await inventory();
    if (!alerts.length) return result("no-alerts");
    const lock = randomUUID();
    if (await redis(["SET", key, lock, "EX", 90, "NX"]) !== "OK") {
      if (await redis(["GET", key]) === "sent") return result("already-sent");
      throw new SecurityError(409, "A reminder is being processed.", 90);
    }
    const rows = alerts.slice(0, 100).map(a => `${a.name} — ${a.colour}, ${a.size}: ${a.remaining} available`);
    if (alerts.length > rows.length) rows.push("The collection desk lists the remaining low-stock variants.");
    const digest = hash(`blossom-stock:${day}:${recipient}`);
    digest[6] = (digest[6] & 15) | 64;
    digest[8] = (digest[8] & 63) | 128;
    const idempotencyKey = digest.subarray(0, 16).toString("hex").replace(/^(........)(....)(....)(....)(............)$/, "$1-$2-$3-$4-$5");
    const response = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST", cache: "no-store", redirect: "error", signal: AbortSignal.timeout(8000),
      headers: { "api-key": apiKey, "Content-Type": "application/json" },
      body: JSON.stringify({ sender: { email: sender, name: "Blossom" }, to: [{ email: recipient }], headers: { idempotencyKey },
        subject: "Blossom stock to review", textContent: rows.join("\n"),
        htmlContent: "<p>These variants have reached their stock alert level.</p><ul>" + rows.map(r => "<li>" + escapeHtml(r) + "</li>").join("") + "</ul>" }),
    });
    const responseBody = await response.json().catch(() => ({}));
    if (!response.ok && responseBody.code !== "duplicate_parameter") throw unavailable();
    // Only the task that acquired this day’s lease can record its completion.
    const completed = await redis(["EVAL", "if redis.call('GET',KEYS[1])==ARGV[1] then return redis.call('SET',KEYS[1],'sent','EX',172800) end; return 0", 1, key, lock]);
    if (completed !== "OK") throw unavailable();
    return result("sent");
  } catch (error) { return securityResponse(error); }
}
