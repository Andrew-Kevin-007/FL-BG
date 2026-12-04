import Link from "next/link";
import type { ReactNode } from "react";
import CareLayout from "./CareLayout";
import styles from "./help.module.css";

export default function CareArticle({ title, children }: { title: string; children: ReactNode }) {
  return (
    <CareLayout title={title}>
      <article className={styles.prose}>{children}</article>
      <Link className={styles.contact} href="/shop/help#grievances">Customer care and complaints</Link>
    </CareLayout>
  );
}
