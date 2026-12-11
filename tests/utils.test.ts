import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { alreadyOrderedToday, isValidIndianMobile, markOrderedToday, normalizePhone, validMobile } from "@/lib/utils";

describe("normalizePhone", () => {
  it.each([
    ["9876543210", "9876543210"],
    ["98765 43210", "9876543210"],
    ["+91 98765-43210", "9876543210"],
    ["919876543210", "9876543210"],
    ["09876543210", "9876543210"],
    ["0919876543210", "9876543210"],
    ["+91 (987) 654 3210", "9876543210"],
  ])("normalises %j to %j", (input, expected) => {
    expect(normalizePhone(input)).toBe(expected);
  });

  it("returns short input as typed digits (no padding)", () => {
    expect(normalizePhone("98765")).toBe("98765");
  });

  it("handles non-string values", () => {
    expect(normalizePhone(undefined)).toBe("");
    expect(normalizePhone(null)).toBe("");
    expect(normalizePhone(9876543210)).toBe("9876543210");
  });
});

describe("isValidIndianMobile", () => {
  it.each(["6000000000", "7999999999", "8871327436", "9876543210"])("accepts %s", (p) => {
    expect(isValidIndianMobile(p)).toBe(true);
  });
  it.each(["5876543210", "1234567890", "987654321", "98765432101", "98765abcde", ""])("rejects %j", (p) => {
    expect(isValidIndianMobile(p)).toBe(false);
  });
});

describe("validMobile", () => {
  it("returns the normalised number when valid", () => {
    expect(validMobile("+91 98765 43210")).toBe("9876543210");
  });
  it("returns null when invalid", () => {
    expect(validMobile("12345")).toBeNull();
    expect(validMobile("+91 12345 67890")).toBeNull();
    expect(validMobile({})).toBeNull();
  });
});

describe("already-ordered-today guard", () => {
  let store: Map<string, string>;
  beforeEach(() => {
    store = new Map();
    vi.stubGlobal("localStorage", {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => void store.set(k, v),
    });
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  it("is false before an order and true after markOrderedToday", () => {
    expect(alreadyOrderedToday("9876543210")).toBe(false);
    markOrderedToday("9876543210");
    expect(alreadyOrderedToday("9876543210")).toBe(true);
    expect(alreadyOrderedToday("9876543211")).toBe(false);
  });

  it("uses the IST calendar day (resets at IST midnight, not UTC)", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-11T18:20:00Z")); // 23:50 IST, 11 Dec
    markOrderedToday("9876543210");
    expect(alreadyOrderedToday("9876543210")).toBe(true);
    vi.setSystemTime(new Date("2026-12-11T18:40:00Z")); // 00:10 IST, 12 Dec
    expect(alreadyOrderedToday("9876543210")).toBe(false);
  });

  it("never throws when storage is unavailable", () => {
    vi.stubGlobal("localStorage", {
      getItem: () => {
        throw new Error("blocked");
      },
      setItem: () => {
        throw new Error("blocked");
      },
    });
    expect(() => markOrderedToday("9876543210")).not.toThrow();
    expect(alreadyOrderedToday("9876543210")).toBe(false);
  });
});
