import { after, NextResponse } from "next/server";
import { CRM_ORDER, PACKS } from "@/lib/config";
import type { CrmOrder } from "@/lib/db";
import { CUSTOMER_WAIT_MS, saveOrderWithRetry, waitAtMost } from "@/lib/orders";
import { appendRecord } from "@/lib/store";
import { validMobile } from "@/lib/utils";

/**
 * Logins to the DB server take 5 s to over 45 s. The customer waits up to CUSTOMER_WAIT_MS for
 * their RKCRM##### order ID; the save then continues in after(). 3 attempts of up to ~75 s each fit
 * in 300 s (Vercel Fluid compute allows 300 s on Hobby).
 */
export const maxDuration = 300;

function optional(value: unknown): string | null {
  const s = typeof value === "string" ? value.trim() : "";
  return s || null;
}

export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ success: false, error: "Invalid JSON" }, { status: 400 });
  }

  // Honeypot: bots fill the hidden field — pretend success, store nothing.
  if (typeof body._wurl === "string" && body._wurl.trim()) {
    return NextResponse.json({ success: true, orderId: null });
  }

  const name = String(body.name ?? "").trim();
  const phone = validMobile(body.phone);
  const address = String(body.address ?? "").trim();
  const pincode = String(body.pincode ?? "").replace(/\D/g, "");
  // Price comes from our own pack list, never from the browser.
  const pack = PACKS.find((p) => p.qty === Number(body.quantity ?? 1));
  if (name.length < 2 || !phone || !address || pincode.length !== 6 || !pack) {
    return NextResponse.json({ success: false, error: "Missing or invalid fields" }, { status: 400 });
  }

  const city = optional(body.city);
  const state = optional(body.state);
  const tracking = [
    ["utm_source", body.utmSource],
    ["utm_medium", body.utmMedium],
    ["utm_campaign", body.utmCampaign],
    ["src", body.source],
  ]
    .filter(([, v]) => typeof v === "string" && v && v !== "direct")
    .map(([k, v]) => `${k}=${v}`);

  const order: CrmOrder = {
    orderIdPrefix: CRM_ORDER.ORDER_ID_PREFIX,
    name,
    phone,
    address,
    city,
    pincode,
    state: state?.toUpperCase() ?? null,
    district: city?.toUpperCase() ?? null,
    status: CRM_ORDER.STATUS,
    websiteSource: CRM_ORDER.WEBSITE_SOURCE,
    channelName: CRM_ORDER.CHANNEL_NAME,
    paymentStatus: CRM_ORDER.PAYMENT_STATUS,
    productName: CRM_ORDER.PRODUCT_NAME,
    quantity: pack.qty,
    price: pack.price,
    remark: ["Website order", ...tracking].join(" · "),
  };

  // Every attempt failed: keep the full order in the logs so it can be entered by hand.
  const saving = saveOrderWithRetry(order, (o) => appendRecord("orders-unsaved", { ...body, ...o }));
  after(() => saving); // keep the function alive until the save has finished
  const outcome = await waitAtMost(saving, CUSTOMER_WAIT_MS);

  if (outcome === "pending") {
    // Still connecting: confirm now, the order ID is assigned when the insert lands.
    return NextResponse.json({ success: true, orderId: null, pending: true });
  }
  if (outcome === null) {
    return NextResponse.json({ success: false, error: "Order could not be saved" }, { status: 503 });
  }
  return NextResponse.json({ success: true, orderId: outcome.orderId });
}
