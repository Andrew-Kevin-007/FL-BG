"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { deliveryStatus, type Shipment } from "@/lib/commerce/fulfilment";
import { useCart, removeFromCart } from "@/lib/cart/selections";
import styles from "../checkout.module.css";

export default function Receipt() {
  const [receipt, setReceipt] = useState<{ id?: string; status?: string; error?: string; shipment?: Shipment }>({});
  const [refresh, setRefresh] = useState(0);
  const reference = useRef<string | null>(null);
  const cart = useCart();
  useEffect(() => {
    // A callback may arrive after another tab starts checkout and changes the receipt cookie.
    // A reference can rule out a mismatch. Only the server decides payment status.
    if (window.location.search) {
      reference.current = new URLSearchParams(window.location.search).get("razorpay_payment_link_reference_id");
      window.history.replaceState(null, "", window.location.pathname);
    }
    const controller = new AbortController();
    let timer: ReturnType<typeof setTimeout>,
      count = 0;
    async function check() {
      try {
        const res = await fetch("/api/checkout/status", {
          signal: AbortSignal.any([controller.signal, AbortSignal.timeout(12_000)]),
          cache: "no-store",
          redirect: "error",
        });
        const data = await res.json();
        if (controller.signal.aborted) return;
        if (!res.ok) {
          setReceipt({ error: data.error ?? "We couldn’t check this payment. Try again in a moment." });
          return;
        }
        if (reference.current && reference.current !== data.id) {
          setReceipt({ error: "This browser has a different checkout open. Contact Blossom before making another payment." });
          return;
        }
        setReceipt(data);
        if (data.status === "pending" && count++ < 12) timer = setTimeout(check, 5000);
      } catch {
        if (!controller.signal.aborted)
          setReceipt({ error: "Payment status is temporarily unavailable. Refresh to check again." });
      }
    }
    void check();
    return () => {
      controller.abort();
      clearTimeout(timer);
    };
  }, [refresh]);
  useEffect(() => {
    if (receipt.status !== "paid" && receipt.status !== "expired") return;
    try {
      const saved = JSON.parse(sessionStorage.getItem("blossom-paid-bag") ?? "null");
      if (!receipt.id || saved?.id !== receipt.id) return;
      if (receipt.status === "paid" && JSON.stringify(saved.lines) !== JSON.stringify(cart)) return;
      sessionStorage.removeItem("blossom-paid-bag");
      sessionStorage.removeItem("blossom-payment-attempt");
      if (receipt.status === "paid") cart.forEach(removeFromCart);
    } catch {
      /* Private browsing can restrict access to storage. */
    }
  }, [cart, receipt]);
  const message =
    receipt.error ??
    {
      paid: "Your payment is confirmed. Thank you for choosing Blossom.",
      pending: "We’re waiting for confirmation from Razorpay. Please check here before paying again.",
      expired: "This payment window has closed. Your pieces are still in your cart.",
      review:
        "Your payment needs a review by Blossom. Please contact us with your order reference before making another payment.",
    }[receipt.status ?? ""] ??
    "Checking your payment…";
  return (
    <section className={styles.status}>
      <p role="status">{message}</p>
      {receipt.shipment && <p>{deliveryStatus(receipt.shipment)}</p>}
      {receipt.id && <p>Order reference {receipt.id}</p>}
      {(receipt.status === "pending" || receipt.error) &&
        <button type="button" className={styles.pay} onClick={() => {
          setReceipt({});
          setRefresh(n => n + 1);
        }}>Check again</button>}
      {(receipt.status === "review" || receipt.error) && <p><Link href="/contact">Contact Blossom</Link></p>}
      {receipt.status === "paid" && <Link href="/shop/all">Back to the collection</Link>}
      {receipt.status === "expired" && <Link href="/shop/checkout">Return to your cart</Link>}
    </section>
  );
}
