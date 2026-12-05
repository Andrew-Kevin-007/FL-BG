import { Pool, type PoolClient } from "pg";
import { unavailable } from "@/lib/auth/security";

let pool: Pool | undefined;
export const catalogConfigured = () => Boolean(process.env.DATABASE_URL?.trim());

export function database() {
  if (pool) return pool;
  if (!catalogConfigured()) throw unavailable();
  const url = new URL(process.env.DATABASE_URL!);
  if (!["postgresql:", "postgres:"].includes(url.protocol)) throw unavailable();
  const local = ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname);
  // Explicit TLS configuration wins over connection-string SSL shortcuts in node-postgres.
  for (const key of ["sslmode", "sslcert", "sslkey", "sslrootcert", "uselibpqcompat", "ssl"])
    url.searchParams.delete(key);
  pool = new Pool({
    connectionString: url.toString(),
    max: 5,
    connectionTimeoutMillis: 5000,
    statement_timeout: 8000,
    idle_in_transaction_session_timeout: 10000,
    ssl:
      local && process.env.NODE_ENV !== "production"
        ? false
        : { rejectUnauthorized: true, ca: process.env.BLOSSOM_DATABASE_CA?.replace(/\\n/g, "\n") },
  });
  pool.on("error", () => console.error("Blossom database connection interrupted"));
  return pool;
}

export async function transaction<T>(work: (tx: PoolClient) => Promise<T>) {
  const client = await database().connect();
  let broken = false;
  try {
    await client.query("BEGIN");
    const result = await work(client);
    await client.query("COMMIT");
    return result;
  } catch (error) {
    try {
      await client.query("ROLLBACK");
    } catch {
      broken = true;
    }
    throw error;
  } finally {
    client.release(broken);
  }
}
