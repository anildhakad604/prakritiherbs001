/**
 * Central site configuration.
 *
 * Every business detail shown on the site (brand, phones, email, GSTIN,
 * prices, UPI payee) lives here so it can be changed in one place.
 */

export const FONT = "system-ui, -apple-system, Roboto, Arial, sans-serif";
export const BRAND_GREEN = "#39593d";
export const BRAND_GOLD = "#e6cf73";

/** Starting price (1 pack) and MRP of one pack (₹). Other packs are in PACKS below. */
export const PRICE = 1499;
export const MRP = 3999;

/** Formats a rupee amount Indian-style, e.g. 1499 → "1,499". */
export function inr(amount: number): string {
  return amount.toLocaleString("en-IN");
}

/** Discount vs MRP, rounded to a whole percent (1499 vs 3999 → 63). */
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
  url: "https://www.rishikulherbs.shop",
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
  /**
   * The QR shown on desktop is generated with the amount in it, for the same payee as the
   * client's own PhonePe QR poster (which has no amount, so apps asked for it).
   */
  qrId: "rishikulherbs@axl",
  qrName: "RISHIKUL HERBS",
  /** The client's own QR poster: shown only if the generated QR cannot be drawn. */
  qrImage: "/images/payment-qr.jpg",
  /** 1-pack price with the 10% online-payment discount: ₹1,499 → ₹1,349. */
  defaultAmount: 1349,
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
  { qty: 1, label: "1 Pack", price: PRICE, mrp: MRP, tag: null, desc: "1 महीने का कोर्स" },
  { qty: 2, label: "2 Packs", price: 1999, mrp: MRP * 2, tag: "Best Seller", desc: "2 महीने का कोर्स" },
  { qty: 3, label: "3 Packs", price: 2399, mrp: MRP * 3, tag: "Best Value", desc: "3 महीने का कोर्स" },
];

/**
 * How website orders are written to dbo.TblOrders in the CRM database.
 * Values match what the CRM's existing rows use, so its filters and reports pick them up.
 */
export const CRM_ORDER = {
  /**
   * Website order IDs: this prefix + a running number shared with the other website (RKCRM00001, RKCRM00002, …),
   * assigned by the database. The CRM's own orders use "RRRCRM####", so the two can't collide.
   */
  ORDER_ID_PREFIX: "RKCRM",
  STATUS: "Confirm Order",
  PAYMENT_STATUS: "Pending",
  /** Product name as the CRM knows it (its product filter matches on this). */
  PRODUCT_NAME: "VigorKing Power Combo",
  WEBSITE_SOURCE: "rishikulherbs.shop",
  CHANNEL_NAME: "rishikulherbs.shop",
};

/** Fires the global event that opens the COD order modal. */
export function openOrderModal() {
  window.dispatchEvent(new CustomEvent("openOrderModal"));
}
