"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { deliveryStatus, type Shipment } from "@/lib/commerce/fulfilment";
import { useCart, removeFromCart } from "@/lib/cart/selections";
import styles from "../checkout.module.css";

export default function Receipt() {
  const [receipt, setReceipt] = useState<{ id?: string; status?: string; error?: string; shipment?: Shipment }>({});
  const cart = useCart();
  useEffect(() => {
    const controller = new AbortController();
    let timer: ReturnType<typeof setTimeout>,
      count = 0;
    async function check() {
      try {
        const res = await fetch("/api/checkout/status", {
          signal: controller.signal,
          cache: "no-store",
        });
        const data = await res.json();
        if (controller.signal.aborted) return;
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
  }, []);
  useEffect(() => {
    if (receipt.status === "expired") {
      try {
        sessionStorage.removeItem("blossom-payment-attempt");
      } catch {
        /* Optional retry retention. */
      }
    }
    if (receipt.status !== "paid" || !cart.length) return;
    try {
      const saved = JSON.parse(sessionStorage.getItem("blossom-paid-bag") ?? "null");
      if (saved?.id !== receipt.id || JSON.stringify(saved.lines) !== JSON.stringify(cart)) return;
      sessionStorage.removeItem("blossom-paid-bag");
      sessionStorage.removeItem("blossom-payment-attempt");
      cart.forEach(removeFromCart);
    } catch {
      /* Private browsing can restrict access to storage. */
    }
  }, [cart, receipt]);
  const message =
    receipt.error ??
    {
      paid: "Your payment is confirmed. Thank you for choosing Blossom.",
      pending: "We are awaiting confirmation from Razorpay. You can return here to check again.",
      expired: "This payment window has closed. You can return to your bag.",
      review:
        "Your payment needs a review by Blossom. Please contact us with your order reference before making another payment.",
    }[receipt.status ?? ""] ??
    "Checking your payment…";
  return (
    <section className={styles.status}>
      <p role="status">{message}</p>
      {receipt.shipment && <p>{deliveryStatus(receipt.shipment)}</p>}
      {receipt.id && <p>Order reference {receipt.id}</p>}
      <Link href={receipt.status === "paid" ? "/shop/all" : "/shop/checkout"}>
        {receipt.status === "paid" ? "Back to the collection" : "Return to your bag"}
      </Link>
      {receipt.status === "review" && (
        <p>
          <Link href="/contact">Contact Blossom</Link>
        </p>
      )}
    </section>
  );
}
