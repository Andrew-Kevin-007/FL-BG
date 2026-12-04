import CareArticle from "@/components/help/CareArticle";
import { consumerRules } from "@/lib/customerCare";

export const metadata = { title: "Delivery and returns", alternates: { canonical: "/shop/help/delivery-returns" } };

export default function DeliveryReturns() {
  return (
    <CareArticle title="Delivery and returns">
      <h2 id="shipping">Before you buy</h2>
      <p>Online checkout is currently closed. For a direct order, ask for the delivery destination, expected date, item price including applicable taxes, shipping charge and total in writing before paying. For school deliveries, check whether the agreed handover is at the school or your home.</p>
      <h2 id="returns">If the wrong garment arrives</h2>
      <p>If your garment is defective, counterfeit, or differs from the size, fabric, finish or other features agreed at purchase, you can request a return and refund. The same protection applies to personalised garments. If you prefer a replacement, say so when you contact the seller.</p>
      <h2>If delivery is late</h2>
      <p>For an online consumer purchase, you can request a return and refund if the seller misses the stated delivery schedule. Rule 7(4) makes an exception for delay caused by force majeure. That exception concerns lateness only. <a href={consumerRules + "#page=11"}>Read rule 7 of the E-Commerce Rules.</a></p>
      <h2>If you change your mind or want another size</h2>
      <p>For a correctly supplied item, check the exchange window, condition requirements and return postage quoted at purchase. This catalogue currently offers no general change-of-mind period. Any exchange offer made to you at purchase still applies.</p>
      <h2>Request a return or cancellation</h2>
      <p>Use the seller contact on your invoice or order confirmation. Include the order reference, item and issue, and tell us whether you want a refund or exchange. A photo may help explain a defect. Ask for return instructions, the destination and who will cover postage before sending the garment.</p>
      <p>For cancellation, contact the seller promptly with the order reference. An online seller may charge a cancellation fee only if it bears a comparable charge when it cancels unilaterally. Accepted refunds must be paid within a reasonable period, subject to any applicable payment rules. Ask for the amount, refund reference and expected credit date. <a href={consumerRules + "#page=9"}>Read rule 4 on cancellations and refunds.</a></p>
    </CareArticle>
  );
}
