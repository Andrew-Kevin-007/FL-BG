import Link from "next/link";
import type { ReactNode } from "react";
import { policies } from "@/lib/customerCare";
import styles from "./help.module.css";

export default function CareLayout({ title, children }: { title: string; children: ReactNode }) {
  const pages = [{ id: "faq", label: "Help and FAQs", href: "/shop/help" }, ...policies];

  return (
    <main id="mainContent" tabIndex={-1} className={styles.page}>
      <div className={styles.layout}>
        <div className={styles.intro}>
          <h1>{title}</h1>
          <nav aria-label="Customer care" className={styles.links}>
            {pages.map((page) => (
              <Link key={page.href} id={title === "Help and FAQs" && page.id !== "faq" ? page.id : undefined} href={page.href} aria-current={title === page.label ? "page" : undefined}>
                {page.label}
              </Link>
            ))}
          </nav>
        </div>
        <div className={styles.body}>{children}</div>
      </div>
    </main>
  );
}
