import { pageMetadata } from "@/lib/seo";
import Link from "next/link";
import CareArticle from "@/components/help/CareArticle";
import { consumerAct } from "@/lib/customerCare";

export const metadata = pageMetadata("/shop/help/terms", "Terms of use",
  "Read the terms for browsing Blossom’s collection, placing an order and contacting the seller.", "/campaign/cloth.webp");

export default function Terms() {
  return (
    <CareArticle title="Terms of use">
      <h2>Using Blossom’s catalogue</h2>
      <p>These terms apply to the Blossom website and catalogue. You can browse clothing, save favourites, select garments for your cart and enquire about institutional supply. Pieces marked as previews are samples. Saving an item, requesting an alert or sending an enquiry creates no order, stock reservation or payment obligation.</p>
      <h2>Retail purchases and institutional proposals</h2>
      <p>Before placing a direct order, check the identity of the seller, garment specifications, quantities, total payable, delivery schedule and return terms. An order is formed when the parties agree to the offer. A school or institutional enquiry is a request for a proposal. The accepted quotation or supply agreement governs the resulting contract.</p>
      <p>A person placing an order must be legally competent to contract. A parent or guardian can place an order for a child. Offers and acceptance can be communicated electronically. <a href="https://www.indiacode.nic.in/handle/123456789/12845">Indian Contract Act, sections 10 and 11</a> · <a href="https://www.indiacode.nic.in/indiacode/handle/123456789/1999?locale=en">Information Technology Act, section 10A</a></p>
      <h2>Prices, payments and changes</h2>
      <p>The catalogue displays prices in the currency shown for the active market. Where online orders are available, review the currency, delivery charge and total before proceeding to the payment provider. Keep the quote or confirmation that applied when you purchased. A later change to a price or to these website terms does not by itself change an accepted order.</p>
      <h2>Website content</h2>
      <p>You may share page links and use the catalogue to evaluate a purchase or proposal. Obtain permission from the relevant rights holder before using photographs or branding in your own advertising. Give accurate information in enquiries and use an email address you control when requesting updates.</p>
      <h2>Consumer rights and disputes</h2>
      <p>Indian law applies. Statutory rights for defective goods, misleading descriptions and unfair practices remain available. You may approach the competent consumer commission, including one with jurisdiction where you reside or personally work for gain, when the Act applies. Contacting Blossom or the National Consumer Helpline does not waive that right. <a href={consumerAct}>Consumer Protection Act, 2019, including section 34</a></p>
      <p><Link href="/shop/help/delivery-returns">Read the delivery and returns policy.</Link></p>
    </CareArticle>
  );
}
