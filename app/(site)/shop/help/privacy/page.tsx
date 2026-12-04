import Link from "next/link";
import CareArticle from "@/components/help/CareArticle";

export const metadata = { title: "Privacy policy", alternates: { canonical: "/shop/help/privacy" } };

export default function Privacy() {
  return (
    <CareArticle title="Privacy policy">
      <p>This notice covers Blossom’s catalogue, enquiries and optional email alerts. You can browse without creating a customer profile. Online checkout is closed, and this website does not collect card details.</p>
      <h2>Your cart and wishlist</h2>
      <p>Your browser stores saved product identifiers and cart selections, including size, colour and quantity, on this device. You can remove items individually or clear this site’s browser data to erase both lists. On a shared device, another person using the same browser may see them.</p>
      <h2>Product emails and stock alerts</h2>
      <p>When signups are available, we use your email address and the topic you choose to send a confirmation request through Brevo, our email service. A stock request identifies the product and size. Confirming a stock alert does not subscribe you to seasonal marketing. You can browse and shop without opting in.</p>
      <p>Brevo processes list membership, confirmation and delivery records for these messages. Use the unsubscribe link in a campaign email to stop future mailings. Unsubscribing may leave a suppression record so your choice is respected. Clearing your browser data does not unsubscribe your email address.</p>
      <h2>Enquiries and service providers</h2>
      <p>If you contact Blossom, we use the contact details and message you provide to respond, arrange a meeting or handle a complaint. Please leave passwords, payment credentials and identity documents out of routine enquiries. Our hosting provider receives technical request information, including an IP address, to deliver the site.</p>
      <p>Links to email, WhatsApp and maps open other services. If a Calendly scheduler is displayed, loading it connects your browser to Calendly. Details you enter there are processed for the booking under that service’s notice as well.</p>
      <h2>Retention, access and correction</h2>
      <p>We use subscriber information while a subscription is active and retain records needed to honour opt-outs. We keep enquiry and complaint correspondence as needed to handle the matter and meet applicable legal obligations. To request access, correction or deletion, contact customer care from the email address concerned. Tell us which subscription or enquiry you mean. We may need to verify the request or retain records required by law.</p>
      <p><Link href="/shop/help#grievances">Find the seller and grievance contacts.</Link> For an existing purchase, you can also use the seller details on your invoice.</p>
      <h2>Indian privacy law</h2>
      <p>This notice is read with applicable Indian privacy law, including the Information Technology Act and its 2011 privacy rules. The Digital Personal Data Protection Act, 2023 and its 2025 Rules have staggered commencement dates. <a href="https://upload.indiacode.nic.in/showfile?actid=AC_CEN_45_76_00001_200021_1517807324077&filename=GSR313E_10511%281%29_0.pdf&type=rule">2011 Rules</a> · <a href="https://www.meity.gov.in/static/uploads/2025/11/c56ceae6c383460ca69577428d36828b.pdf">Official commencement notification</a></p>
    </CareArticle>
  );
}
