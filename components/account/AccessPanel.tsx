import { cookies } from "next/headers";
import { customerOrders } from "@/lib/commerce/orders";
import { deliveryStatus } from "@/lib/commerce/fulfilment";
import { catalogConfigured } from "@/lib/commerce/db";
import Link from "next/link";
import { currentSession } from "@/lib/auth/session";
import { identityConfigured, practiceEnabled } from "@/lib/auth/provider";
import AccountForm, { OwnerSessionGuard } from "./AccountForm";
import Inventory from "@/components/admin/Inventory";
import styles from "./account.module.css";

export default async function AccessPanel({ owner = false }: { owner?: boolean }) {
  await cookies();
  const enabled = identityConfigured() && (!owner || (catalogConfigured() && process.env.BLOSSOM_OWNER_USER_ID?.trim()));
  const unavailable = <main id="mainContent" tabIndex={-1} className={styles.page}><div className={styles.content}>
    <h1>{owner ? "Owner sign-in" : "Your account"}</h1>
    <p className={styles.intro}>{owner ? "Owner access is currently unavailable." : "Account sign-in is currently unavailable. You can still browse the collection."}</p>
    <Link className={styles.textButton} href="/shop/all">Explore the collection</Link>
  </div></main>;
  if (owner && practiceEnabled()) return <Inventory demo />;
  if (!enabled) return unavailable;
  const session = await currentSession(owner).catch(() => undefined);
  if (session === undefined) return unavailable;
  if (owner && session?.identity.owner) {
    const locksAt = new Date(session.expiresAt).toLocaleTimeString("en-IN", { timeZone: "Asia/Kolkata" });
    return <OwnerSessionGuard expiresAt={session.expiresAt}><Inventory locksAt={locksAt} /></OwnerSessionGuard>;
  }
  const showOrders = !owner && session && catalogConfigured();
  const orders = showOrders ? await customerOrders(session.identity.id).catch(() => null) : null;
  return <main id="mainContent" tabIndex={-1} className={styles.page}>
    <AccountForm identity={owner ? undefined : session?.identity} owner={owner} pendingFactor={owner && session?.method === "owner-password"} />
    {showOrders && <section className={styles.history}>
      <h2>Recent orders</h2>
      {!orders ? <p>Order history is temporarily unavailable.</p> : !orders.length ?
        <p>Orders placed while signed in will appear here after payment.</p> : orders.map(order =>
          <details key={order.id}>
            <summary>{order.created_at.toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata" })} · {order.state === "review" ? "Payment under review" : deliveryStatus(order)}</summary>
            <p>Order {order.id}</p>
            {order.items.map(line => <p key={[line.slug,line.size,line.colour].join("/")}>{line.name} · {line.colour} · {line.size} × {line.qty}</p>)}
            <p>Total {(order.total / 100).toLocaleString("en-IN", { style: "currency", currency: "INR" })}</p>
            <Link href="/shop/help/delivery-returns">Delivery and returns</Link>
          </details>)}
    </section>}
  </main>;
}
