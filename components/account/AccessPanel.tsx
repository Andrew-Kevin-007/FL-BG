import { cookies } from "next/headers";
import Link from "next/link";
import { currentSession } from "@/lib/auth/session";
import { identityConfigured } from "@/lib/auth/provider";
import AccountForm from "./AccountForm";
import Inventory from "@/components/admin/Inventory";
import styles from "./account.module.css";

export default async function AccessPanel({ owner = false }: { owner?: boolean }) {
  await cookies();
  const enabled = identityConfigured() && (!owner || process.env.BLOSSOM_OWNER_USER_ID);
  const unavailable = <main id="mainContent" tabIndex={-1} className={styles.page}><div className={styles.content}>
    <h1>{owner ? "Owner sign-in" : "Your account"}</h1>
    <p className={styles.intro}>{owner ? "Owner access is currently unavailable." : "Account sign-in is currently unavailable. You can still browse the collection."}</p>
    <Link className={styles.textButton} href="/shop/all">Explore the collection</Link>
  </div></main>;
  if (!enabled && owner && process.env.NODE_ENV === "development" && !process.env.DATABASE_URL)
    return <Inventory demo />;
  if (!enabled) return unavailable;
  const session = await currentSession().catch(() => undefined);
  if (session === undefined) return unavailable;
  if (owner && session?.identity.owner) return <Inventory />;
  return <main id="mainContent" tabIndex={-1} className={styles.page}><AccountForm identity={session?.identity} owner={owner} pendingFactor={owner && session?.method === "owner-password"} /></main>;
}
