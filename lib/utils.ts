/** Normalises any phone input to (at most) 10 Indian mobile digits. */
export function normalizePhone(value: unknown): string {
  let digits = String(value ?? "").replace(/\D/g, "");
  if (digits.length > 10) digits = digits.replace(/^0+/, "");
  if (digits.length > 10 && digits.startsWith("91")) digits = digits.slice(2);
  if (digits.length > 10) digits = digits.replace(/^0+/, "");
  return digits.slice(0, 10);
}

export function isValidIndianMobile(digits: string): boolean {
  return /^[6-9]\d{9}$/.test(digits);
}

/** Returns the normalised 10-digit mobile, or null when invalid. */
export function validMobile(value: unknown): string | null {
  const digits = normalizePhone(value);
  return isValidIndianMobile(digits) ? digits : null;
}

/** IST calendar date (YYYY-MM-DD). */
function istDate(): string {
  const d = new Date(Date.now() + 5.5 * 3600 * 1000);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;
}

export function alreadyOrderedToday(phone: string): boolean {
  try {
    return localStorage.getItem(`crm_ordered_${phone}_${istDate()}`) === "1";
  } catch {
    return false;
  }
}

/** Remembers (in this browser) that this phone ordered today, so a repeat order is blocked. */
export function markOrderedToday(phone: string): void {
  try {
    localStorage.setItem(`crm_ordered_${phone}_${istDate()}`, "1");
  } catch {}
}

export function getCartSessionId(): string {
  const key = "_pk_cid";
  try {
    let id = sessionStorage.getItem(key);
    if (!id) {
      id = crypto.randomUUID();
      sessionStorage.setItem(key, id);
    }
    return id;
  } catch {
    return crypto.randomUUID();
  }
}

/* ---------------------------------------------------------------
 * Traffic-source attribution (agency slug, UTM, referrer) — same
 * rules as the original site, used to tag orders.
 * ------------------------------------------------------------- */

const AGENCY_KEY = "_pk_asrc";
const AD_UTM_SOURCES = new Set([
  "meta", "facebook", "fb", "instagram", "ig", "snapchat", "snap",
  "google", "googleads", "adwords", "tiktok",
]);
const AGENCY_STORE_MAP: Record<string, string> = {
  taj: "Agency Taj Store",
  meta: "Agency Meta Store",
  google: "Agency Google Store",
  facebook: "Agency Facebook Store",
  fb: "Agency Facebook Store",
  delhi: "Agency Delhi Store",
  jaipur: "Agency Jaipur Store",
  mumbai: "Agency Mumbai Store",
  a: "Agency A Store",
  b: "Agency B Store",
};

export function getAgencySource(): string {
  if (typeof window === "undefined") return "";
  const match = window.location.pathname.match(/^\/(?:source-|s\/)([a-z0-9_-]+)/i);
  if (match?.[1]) {
    const slug = match[1].trim().toLowerCase();
    try { localStorage.setItem(AGENCY_KEY, slug); } catch {}
    return slug;
  }
  const params = new URLSearchParams(window.location.search);
  const source = params.get("source")?.trim();
  if (source) {
    const slug = source.toLowerCase();
    try { localStorage.setItem(AGENCY_KEY, slug); } catch {}
    return slug;
  }
  try {
    const stored = localStorage.getItem(AGENCY_KEY);
    if (stored) return stored;
  } catch {}
  const utmSource = params.get("utm_source")?.trim().toLowerCase() ?? "";
  const utmCampaign = params.get("utm_campaign")?.trim().toLowerCase() ?? "";
  return AD_UTM_SOURCES.has(utmSource) && utmCampaign ? utmCampaign : "";
}

export function getVisitorSource(): string {
  if (typeof document === "undefined") return "Direct";
  const ref = document.referrer.toLowerCase();
  if (!ref) return "Direct";
  if (ref.includes("facebook") || ref.includes("fb.")) return "Facebook";
  if (ref.includes("instagram")) return "Instagram";
  if (ref.includes("google")) return "Google";
  return "Referral";
}

export function getUtm() {
  if (typeof window === "undefined") return { source: "", medium: "", campaign: "" };
  const p = new URLSearchParams(window.location.search);
  return {
    source: p.get("utm_source") ?? "",
    medium: p.get("utm_medium") ?? "",
    campaign: p.get("utm_campaign") ?? "",
  };
}

export function resolveWebsiteSource(agency: string, visitorSource: string): string {
  if (agency) {
    const slug = agency.toLowerCase();
    return AGENCY_STORE_MAP[slug] ?? `Agency ${agency.charAt(0).toUpperCase()}${agency.slice(1).toLowerCase()} Store`;
  }
  const utm = getUtm().source.toLowerCase();
  if (utm) {
    if (utm.includes("facebook") || utm === "fb" || utm.includes("instagram") || utm === "ig") return "Meta Store";
    if (utm.includes("google")) return "Google Store";
  }
  if (typeof window !== "undefined") {
    const p = new URLSearchParams(window.location.search);
    if (p.has("fbclid") || p.has("igshid")) return "Meta Store";
    if (p.has("gclid")) return "Google Store";
  }
  if (visitorSource === "Facebook" || visitorSource === "Instagram") return "Meta Store";
  if (visitorSource === "Google") return "Google Store";
  return "Website Store";
}
