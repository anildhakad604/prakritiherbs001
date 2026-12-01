/**
 * Central site configuration.
 *
 * Every business detail shown on the site (brand, phones, email, GSTIN,
 * prices, UPI payee) lives here so it can be changed in one place.
 * Values mirror the live https://prakritiherbs.in landing-page config.
 */

export const FONT = "system-ui, -apple-system, Roboto, Arial, sans-serif";
export const BRAND_GREEN = "#39593d";
export const BRAND_GOLD = "#e6cf73";

export const LP_CONFIG = {
  LP_PRODUCT_NAME: "Sutra Gold+",
  LP_PRODUCT_PRICE: "999",
  LP_HERO_HEADLINE: "7 दिनों में बेहतर जीवन की शुरुआत",
  LP_CTA_PRIMARY_TEXT: "अभी ऑर्डर करें",
  LP_CONTACT_PHONE: "+91-8968122246",
  LP_CONTACT_EMAIL: "help@royalvedahealthcare.com",
  LP_WHATSAPP_NUMBER: "918968122246",
} as const;

export const SITE = {
  url: "https://prakritiherbs.in",
  brandName: "RoyalVeda Healthcare",
  brandNameHindi: "रॉयल वेदा हेल्थकेयर",
  logo: "/logo.png",
  gstin: "08ABOFR9581Q1ZU",
  drawerAddress: "📍 Benad Road, Bhagwan Nagar, Jaipur – 302013 (Rajasthan)",
  secondaryPhone: "+91 8284852859",
  secondaryPhoneTel: "+918284852859",
  helplineShort: "8968122246",
  helplineSpaced: "+91 89681 22246",
  helplineTel: "+918968122246",
};

/** UPI payee used by the "Pay Online" modal. */
export const UPI = {
  id: "bajajpay.6879729.cgr8194761@indus",
  payeeName: "ROHTAK HOSPITAL",
  defaultAmount: 899,
  note: "Sutra Gold+ Order",
};

export type Pack = {
  qty: number;
  label: string;
  price: number;
  mrp: number;
  tag: string | null;
  desc: string;
};

export const PACKS: Pack[] = [
  { qty: 1, label: "1 Pack", price: 999, mrp: 1999, tag: null, desc: "1 महीने का कोर्स" },
  { qty: 2, label: "2 Packs", price: 1499, mrp: 3998, tag: "Best Seller", desc: "2 महीने का कोर्स" },
  { qty: 3, label: "3 Packs", price: 1999, mrp: 5997, tag: "Best Value", desc: "3 महीने का कोर्स" },
];

/** Fires the global event that opens the COD order modal. */
export function openOrderModal() {
  window.dispatchEvent(new CustomEvent("openOrderModal"));
}
