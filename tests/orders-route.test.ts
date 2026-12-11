import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const h = vi.hoisted(() => ({
  insertOrder: vi.fn(),
  appendRecord: vi.fn(),
  background: [] as Promise<unknown>[],
}));

vi.mock("@/lib/db", () => ({ insertOrder: h.insertOrder }));
vi.mock("@/lib/store", () => ({ appendRecord: h.appendRecord }));
vi.mock("next/server", async (importOriginal) => {
  const actual = await importOriginal<typeof import("next/server")>();
  // Run after() callbacks immediately and keep their promise so tests can await them.
  return { ...actual, after: (fn: () => unknown) => void h.background.push(Promise.resolve().then(fn)) };
});

import { POST, maxDuration } from "@/app/api/orders/route";
import { CRM_ORDER } from "@/lib/config";
import type { CrmOrder } from "@/lib/db";
import { CUSTOMER_WAIT_MS, RETRY_DELAYS_MS } from "@/lib/orders";

const saved = { orderId: "RKCRM00001", id: 1450, duplicate: false };

const validBody = {
  name: "  Ramesh Kumar ",
  phone: "+91 98765 43210",
  address: " 12, MG Road ",
  pincode: "452 001",
  city: "Indore",
  state: "Madhya Pradesh",
  quantity: 2,
  amount: 1, // tampered price: must be ignored
  source: "direct",
  utmSource: "facebook",
  utmMedium: "cpc",
  utmCampaign: "winter",
  _wurl: "",
};

function post(body: unknown) {
  return POST(
    new Request("http://localhost/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: typeof body === "string" ? body : JSON.stringify(body),
    }),
  );
}

async function settle() {
  await Promise.all(h.background.splice(0));
}

beforeEach(() => {
  h.insertOrder.mockReset().mockResolvedValue(saved);
  h.appendRecord.mockReset().mockResolvedValue(undefined);
  h.background.length = 0;
  vi.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => vi.useRealTimers());

describe("POST /api/orders: validation", () => {
  it("rejects invalid JSON with 400", async () => {
    const res = await post("{not json");
    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({ success: false, error: "Invalid JSON" });
  });

  it.each(["null", "[]", "123", '"text"'])("rejects a JSON body of %s with 400 (not a 500)", async (raw) => {
    const res = await post(raw);
    expect(res.status).toBe(400);
    expect(h.insertOrder).not.toHaveBeenCalled();
  });

  it("caps very long fields and tracking values", async () => {
    await post({ ...validBody, name: "N".repeat(200_000), address: "A".repeat(2000), city: "C".repeat(500), utmCampaign: "U".repeat(500) });
    const row = h.insertOrder.mock.calls[0][0];
    expect(row.name).toHaveLength(120);
    expect(row.address).toHaveLength(500);
    expect(row.city).toHaveLength(80);
    expect(row.remark).toMatch(new RegExp(`utm_campaign=U{120}$`));
  });

  it.each([
    ["name is an object", { name: { first: "Ramesh" } }],
    ["name is an array", { name: ["Ramesh", "Kumar"] }],
    ["address is a number", { address: 12345 }],
    ["name too short", { name: "A" }],
    ["name blank", { name: "   " }],
    ["phone invalid", { phone: "12345" }],
    ["phone not Indian mobile", { phone: "5123456789" }],
    ["address blank", { address: "  " }],
    ["pincode 5 digits", { pincode: "45200" }],
    ["pincode 7 digits", { pincode: "4520011" }],
    ["pincode missing", { pincode: undefined }],
    ["quantity not a pack", { quantity: 4 }],
    ["quantity zero", { quantity: 0 }],
  ])("rejects %s with 400 and saves nothing", async (_label, patch) => {
    const res = await post({ ...validBody, ...patch });
    expect(res.status).toBe(400);
    expect((await res.json()).success).toBe(false);
    await settle();
    expect(h.insertOrder).not.toHaveBeenCalled();
  });

  it("treats a filled honeypot as a bot: success response, nothing saved", async () => {
    const res = await post({ ...validBody, _wurl: "http://spam.example" });
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ success: true, orderId: null });
    await settle();
    expect(h.insertOrder).not.toHaveBeenCalled();
    expect(h.appendRecord).not.toHaveBeenCalled();
  });
});

describe("POST /api/orders: saving", () => {
  it("returns the RKCRM order id assigned by the database and inserts the mapped CRM row", async () => {
    const res = await post(validBody);
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ success: true, orderId: "RKCRM00001" });

    expect(h.insertOrder).toHaveBeenCalledTimes(1);
    const row: CrmOrder = h.insertOrder.mock.calls[0][0];
    expect(row).toEqual({
      orderIdPrefix: "RKCRM",
      name: "Ramesh Kumar",
      phone: "9876543210",
      address: "12, MG Road",
      city: "Indore",
      pincode: "452001",
      state: "MADHYA PRADESH",
      district: "INDORE",
      status: CRM_ORDER.STATUS,
      websiteSource: CRM_ORDER.WEBSITE_SOURCE,
      channelName: CRM_ORDER.CHANNEL_NAME,
      paymentStatus: CRM_ORDER.PAYMENT_STATUS,
      productName: CRM_ORDER.PRODUCT_NAME,
      quantity: 2,
      price: 1999,
      remark: "Website order · utm_source=facebook · utm_medium=cpc · utm_campaign=winter",
    });
    await settle();
    expect(h.appendRecord).not.toHaveBeenCalled();
  });

  it("uses the shared RKCRM prefix and the CRM's product/status values", () => {
    expect(CRM_ORDER).toMatchObject({
      ORDER_ID_PREFIX: "RKCRM",
      STATUS: "Confirm Order",
      PAYMENT_STATUS: "Pending",
      PRODUCT_NAME: "VigorKing Power Combo",
      WEBSITE_SOURCE: "rishikulherbs.shop",
    });
  });

  it("returns the first order's id for a de-duplicated repeat", async () => {
    h.insertOrder.mockResolvedValue({ orderId: "RKCRM00007", id: 1456, duplicate: true });
    expect(await (await post(validBody)).json()).toEqual({ success: true, orderId: "RKCRM00007" });
  });

  it.each([
    [1, 1499],
    [2, 1999],
    [3, 2399],
  ])("prices %i pack(s) at ₹%i from the server pack list", async (quantity, price) => {
    await post({ ...validBody, quantity, amount: 99999 });
    expect(h.insertOrder.mock.calls[0][0]).toMatchObject({ quantity, price });
  });

  it("defaults to 1 pack when quantity is omitted", async () => {
    await post({ ...validBody, quantity: undefined });
    expect(h.insertOrder.mock.calls[0][0]).toMatchObject({ quantity: 1, price: 1499 });
  });

  it("stores missing city/state as NULL and a plain remark without tracking", async () => {
    await post({ name: "Sita", phone: "9876543210", address: "Village Rampur", pincode: "110001", _wurl: "" });
    expect(h.insertOrder.mock.calls[0][0]).toMatchObject({ city: null, state: null, district: null, remark: "Website order" });
  });

  it("includes an agency source in the remark", async () => {
    await post({ ...validBody, source: "meta", utmSource: undefined, utmMedium: undefined, utmCampaign: undefined });
    expect(h.insertOrder.mock.calls[0][0].remark).toBe("Website order · src=meta");
  });
});

describe("POST /api/orders: slow or failing database", () => {
  it("retries and returns the id when a later attempt succeeds within the wait", async () => {
    vi.useFakeTimers();
    h.insertOrder.mockRejectedValueOnce(new Error("timeout")).mockRejectedValueOnce(new Error("timeout")).mockResolvedValue(saved);
    const pending = post(validBody);
    await vi.advanceTimersByTimeAsync(RETRY_DELAYS_MS[1] + RETRY_DELAYS_MS[2]);
    const res = await pending;
    expect(await res.json()).toEqual({ success: true, orderId: "RKCRM00001" });
    expect(h.insertOrder).toHaveBeenCalledTimes(3);
    await settle();
    expect(h.appendRecord).not.toHaveBeenCalled();
  });

  it("confirms without an id after the wait, and keeps saving in the background", async () => {
    vi.useFakeTimers();
    let finish!: (v: typeof saved) => void;
    h.insertOrder.mockReturnValue(new Promise((r) => (finish = r)));
    const pending = post(validBody);
    await vi.advanceTimersByTimeAsync(CUSTOMER_WAIT_MS);
    expect(await (await pending).json()).toEqual({ success: true, orderId: null, pending: true });

    expect(h.background).toHaveLength(1); // after() keeps the function alive for the save
    finish(saved);
    await settle();
    expect(h.appendRecord).not.toHaveBeenCalled();
  });

  it("returns 503 and logs the full order when every attempt fails", async () => {
    vi.useFakeTimers();
    h.insertOrder.mockRejectedValue(new Error("Failed to connect"));
    const pending = post(validBody);
    await vi.advanceTimersByTimeAsync(RETRY_DELAYS_MS.reduce((a, b) => a + b, 0));
    const res = await pending;
    expect(res.status).toBe(503);
    expect(await res.json()).toEqual({ success: false, error: "Order could not be saved" });
    expect(h.insertOrder).toHaveBeenCalledTimes(3);
    expect(h.appendRecord).toHaveBeenCalledTimes(1);
    const [name, record] = h.appendRecord.mock.calls[0];
    expect(name).toBe("orders-unsaved");
    expect(record).toMatchObject({ phone: "9876543210", price: 1999, address: "12, MG Road", quantity: 2 });
    // The whole order is in the log line, so it can be recovered from Vercel → Logs (no writable disk there).
    const logged = (console.error as unknown as { mock: { calls: unknown[][] } }).mock.calls.map((c) => String(c[0])).find((m) => m.includes("ORDER NOT SAVED TO DB"));
    expect(logged).toContain("Failed to connect");
    expect(logged).toContain('"phone":"9876543210"');
    expect(logged).toContain('"address":"12, MG Road"');
    expect(logged).toContain('"price":1999');
  });

  it("waits less than the client's 45 s timeout, and the function can outlive 3 slow attempts", () => {
    expect(CUSTOMER_WAIT_MS).toBeLessThan(45_000);
    expect(maxDuration).toBeGreaterThanOrEqual(3 * 75 + 15);
  });
});
