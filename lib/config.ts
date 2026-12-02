/**
 * Central site configuration.
 *
 * Every business detail shown on the site (brand, phones, email, GSTIN,
 * prices, UPI payee) lives here so it can be changed in one place.
 */

export const FONT = "system-ui, -apple-system, Roboto, Arial, sans-serif";
export const BRAND_GREEN = "#39593d";
export const BRAND_GOLD = "#e6cf73";

/** Product price and MRP (₹). */
export const PRICE = 1999;
export const MRP = 3999;

/** Formats a rupee amount Indian-style, e.g. 1999 → "1,999". */
export function inr(amount: number): string {
  return amount.toLocaleString("en-IN");
}

/** Discount vs MRP, rounded to a whole percent (1999 vs 3999 → 50). */
export const SAVE_PERCENT = Math.round(((MRP - PRICE) / MRP) * 100);

export const LP_CONFIG = {
  LP_PRODUCT_NAME: "Rishikul VigorKing Combo",
  LP_PRODUCT_PRICE: String(PRICE),
  LP_HERO_HEADLINE: "नई ऊर्जा और जोश का अनुभव के साथ",
  LP_CTA_PRIMARY_TEXT: "अभी ऑर्डर करें",
  LP_CONTACT_PHONE: "+91-8871327436",
  LP_CONTACT_EMAIL: "support@rishikulherbs.com",
  LP_WHATSAPP_NUMBER: "918871327436",
} as const;

export const SITE = {
  url: "https://prakritiherbs.in",
  brandName: "RishiKul Herbs",
  brandNameHindi: "ऋषिकुल हर्ब्स",
  /** Full horizontal logo (header, menu). */
  logo: "/logo.png",
  /** Square logo mark (footer badge). */
  logoMark: "/logo-mark.png",
  gstin: "23MHGPS2643E1Z8",
  /** Shown in the mobile menu; leave empty to hide. */
  drawerAddress: "",
  /** Optional second support number in the footer; leave empty to hide. */
  secondaryPhone: "",
  secondaryPhoneTel: "",
  helplineShort: "8871327436",
  helplineSpaced: "+91 88713 27436",
  helplineTel: "+918871327436",
};

/** UPI payee used by the "Pay Online" modal. */
export const UPI = {
  id: "Rishikulherbs@ybl",
  payeeName: "RishiKul Herbs",
  /** The client's own payment QR (PhonePe), shown in the modal. */
  qrImage: "/images/payment-qr.jpg",
  /** Price with the 10% online-payment discount: ₹1,999 → ₹1,799. */
  defaultAmount: 1799,
  note: "Rishikul VigorKing Combo Order",
};

export type Pack = {
  qty: number;
  label: string;
  price: number;
  mrp: number;
  tag: string | null;
  desc: string;
};

/** Pack options in the order form. With one pack the picker is hidden. */
export const PACKS: Pack[] = [
  { qty: 1, label: "1 Combo Pack", price: PRICE, mrp: MRP, tag: null, desc: "ऑयल (15 ml) + 30 कैप्सूल" },
];

/** Fires the global event that opens the COD order modal. */
export function openOrderModal() {
  window.dispatchEvent(new CustomEvent("openOrderModal"));
}
