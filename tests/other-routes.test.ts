import { beforeEach, describe, expect, it, vi } from "vitest";

const h = vi.hoisted(() => ({ appendRecord: vi.fn(), getPool: vi.fn() }));
vi.mock("@/lib/store", () => ({ appendRecord: h.appendRecord }));
vi.mock("@/lib/db", () => ({ getPool: h.getPool }));

import { POST as abandonedCart } from "@/app/api/abandoned-cart/route";
import { POST as discountSpin } from "@/app/api/discount-spin/route";
import { POST as warmup } from "@/app/api/orders/warmup/route";
import { GET as lpConfig } from "@/app/api/public/lp-config/route";
import { GET as pincodeLookup } from "@/app/api/public/pincode-lookup/[pincode]/route";
import { GET as settings } from "@/app/api/public/settings/route";
import { LP_CONFIG } from "@/lib/config";

const json = (body: unknown) =>
  new Request("http://localhost/api", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });

beforeEach(() => {
  h.appendRecord.mockReset().mockResolvedValue(undefined);
});

describe("POST /api/abandoned-cart", () => {
  it("saves a cart with a normalised valid phone", async () => {
    const res = await abandonedCart(json({ sessionId: "s1", name: "Ravi", phone: "+91 98765 43210", pincode: "452001" }));
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ success: true });
    expect(h.appendRecord).toHaveBeenCalledWith("abandoned-carts", expect.objectContaining({ sessionId: "s1", phone: "9876543210" }));
  });

  it.each([["12345"], ["1234567890"], [""]])("rejects phone %j with 400", async (phone) => {
    const res = await abandonedCart(json({ phone }));
    expect(res.status).toBe(400);
    expect(h.appendRecord).not.toHaveBeenCalled();
  });

  it("rejects a non-JSON body with 400 instead of crashing", async () => {
    const res = await abandonedCart(new Request("http://localhost/api", { method: "POST", body: "nope" }));
    expect(res.status).toBe(400);
  });
});

describe("POST /api/discount-spin", () => {
  it("saves a lead with a 10% discount", async () => {
    const res = await discountSpin(json({ name: " Ravi ", phone: "9876543210" }));
    expect(res.status).toBe(200);
    expect(h.appendRecord).toHaveBeenCalledWith("discount-leads", { name: "Ravi", phone: "9876543210", discount: "10%" });
  });

  it("requires a name", async () => {
    const res = await discountSpin(json({ name: "  ", phone: "9876543210" }));
    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({ error: "नाम डालें" });
  });

  it.each([["12345"], ["1234567890"]])("rejects phone %j", async (phone) => {
    const res = await discountSpin(json({ name: "Ravi", phone }));
    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({ error: "10 अंकों का मोबाइल नंबर डालें" });
    expect(h.appendRecord).not.toHaveBeenCalled();
  });
});

describe("GET /api/public/pincode-lookup/[pincode]", () => {
  const call = (pincode: string) => pincodeLookup(new Request("http://localhost"), { params: Promise.resolve({ pincode }) });

  it("returns district as city and the state for a known pincode", async () => {
    const fetchMock = vi.spyOn(globalThis, "fetch").mockResolvedValue(
      Response.json([{ Status: "Success", PostOffice: [{ District: "Indore", State: "Madhya Pradesh" }] }]),
    );
    const res = await call("452001");
    expect(await res.json()).toEqual({ found: true, city: "Indore", state: "Madhya Pradesh" });
    expect(fetchMock).toHaveBeenCalledWith("https://api.postalpincode.in/pincode/452001", expect.any(Object));
  });

  it("returns found:false for an unknown pincode", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(Response.json([{ Status: "Error", PostOffice: null }]));
    expect(await (await call("999999")).json()).toEqual({ found: false });
  });

  it("returns found:false when India Post is down", async () => {
    vi.spyOn(globalThis, "fetch").mockRejectedValue(new Error("network"));
    expect(await (await call("452001")).json()).toEqual({ found: false });
  });

  it.each(["45200", "4520011", "abcdef", "../../x"])("does not call India Post for malformed pincode %j", async (pin) => {
    const fetchMock = vi.spyOn(globalThis, "fetch");
    expect(await (await call(pin)).json()).toEqual({ found: false });
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

describe("public config routes", () => {
  it("settings returns an empty object", async () => {
    expect(await (await settings()).json()).toEqual({});
  });
  it("lp-config returns the landing-page config", async () => {
    expect(await (await lpConfig()).json()).toEqual({ success: true, config: LP_CONFIG });
  });
});

describe("POST /api/orders/warmup", () => {
  it("opens the DB connection and reports ready", async () => {
    h.getPool.mockReset().mockResolvedValue({});
    const res = await warmup();
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ready: true });
    expect(h.getPool).toHaveBeenCalledTimes(1);
  });
  it("returns 503 (and does not throw) when the DB is unreachable", async () => {
    h.getPool.mockReset().mockRejectedValue(new Error("Failed to connect"));
    const res = await warmup();
    expect(res.status).toBe(503);
    expect(await res.json()).toEqual({ ready: false });
  });
});
