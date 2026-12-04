// Public disclosures. Set these to the seller's verified particulars before accepting orders.
export const seller = {
  name: process.env.BLOSSOM_LEGAL_NAME?.trim(),
  address: process.env.BLOSSOM_PRINCIPAL_ADDRESS?.trim(),
  branches: process.env.BLOSSOM_BRANCH_ADDRESSES?.trim(),
  phone: process.env.BLOSSOM_CARE_PHONE?.trim(),
  email: process.env.BLOSSOM_CARE_EMAIL?.trim(),
  grievanceName: process.env.BLOSSOM_GRIEVANCE_NAME?.trim(),
  grievanceRole: process.env.BLOSSOM_GRIEVANCE_DESIGNATION?.trim(),
  grievanceEmail: process.env.BLOSSOM_GRIEVANCE_EMAIL?.trim(),
  grievancePhone: process.env.BLOSSOM_GRIEVANCE_PHONE?.trim(),
};

export const policies = [
  { id: "returns", label: "Delivery and returns", href: "/shop/help/delivery-returns" },
  { id: "privacy", label: "Privacy policy", href: "/shop/help/privacy" },
  { id: "terms", label: "Terms of use", href: "/shop/help/terms" },
] as const;

export const consumerRules = "https://consumeraffairs.gov.in/public/upload/files/E%20commerce%20rules_1732703966.pdf";
export const consumerAct = "https://www.indiacode.nic.in/bitstream/123456789/15256/1/a2019-35.pdf";
export const consumerHelpline = "https://consumerhelpline.gov.in/public/";
