import { pageMetadata } from "@/lib/seo";
import CareLayout from "@/components/help/CareLayout";
import FaqList from "@/components/help/FaqList";
import { consumerHelpline, consumerRules, seller } from "@/lib/customerCare";
import styles from "@/components/help/help.module.css";

export const metadata = pageMetadata("/shop/help", "Help and FAQs",
  "Find answers about sizing, shopping, delivery, returns and consumer support at Blossom.", "/campaign/collar.webp");

export default function HelpPage() {
  return (
    <CareLayout title="Help and FAQs">
        <FaqList />
        <section className={`${styles.support} ${styles.prose}`} id="grievances">
          <h2>Consumer grievances</h2>
          <p>For an existing purchase, contact the seller shown on your invoice. Include your order reference, the problem and the outcome you want. Keep a copy of the message and ask for the complaint ticket number so you can follow up.</p>
          {seller.name && <p><strong>Legal seller</strong> · {seller.name}</p>}
          {seller.address && <p><strong>Principal address</strong> · {seller.address}</p>}
          {seller.branches && <p><strong>Branches</strong> · {seller.branches}</p>}
          {seller.email && <p><a href={`mailto:${seller.email}`}>{seller.email}</a></p>}
          {seller.phone && <p><a href={`tel:${seller.phone.replace(/\s/g, "")}`}>{seller.phone}</a></p>}
          {seller.grievanceName && <p><strong>Grievance officer</strong> · {seller.grievanceName}{seller.grievanceRole && `, ${seller.grievanceRole}`}</p>}
          {seller.grievanceEmail && <p><a href={`mailto:${seller.grievanceEmail}`}>{seller.grievanceEmail}</a></p>}
          {seller.grievancePhone && <p><a href={`tel:${seller.grievancePhone.replace(/\s/g, "")}`}>{seller.grievancePhone}</a></p>}
          {!seller.grievanceEmail && <p>The online shop is in preview. Its dedicated grievance mailbox has yet to open.</p>}
          <p>For online consumer complaints, an e-commerce grievance officer must acknowledge receipt within 48 hours and redress the complaint within one month of receipt. <a href={consumerRules + "#page=9"}>Consumer Protection (E-Commerce) Rules, rule 4.</a></p>
          <p>You can call <a href="tel:1915">1915</a> or approach the <a href={consumerHelpline}>National Consumer Helpline</a> for pre-litigation assistance. You can also file directly with the competent consumer commission.</p>
        </section>
    </CareLayout>
  );
}
