"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { CircleAlert, CircleCheck, CircleCheckBig, LoaderCircle, MapPin, X } from "lucide-react";
import { BRAND_GOLD, BRAND_GREEN as GREEN, FONT, LP_CONFIG, PACKS, SITE, inr, type Pack } from "@/lib/config";
import { PRODUCT_IMAGES } from "@/lib/product";
import {
  alreadyOrderedToday,
  getAgencySource,
  getCartSessionId,
  getUtm,
  getVisitorSource,
  isValidIndianMobile,
  markOrderedToday,
  normalizePhone,
  resolveWebsiteSource,
  validMobile,
} from "@/lib/utils";

type PinStatus = "idle" | "detecting" | "pin_ok" | "pin_err";
type FieldErrors = Partial<Record<"name" | "phone" | "address" | "pincode", string>>;

async function lookupPincode(pin: string): Promise<{ city: string; state: string } | null> {
  try {
    const res = await fetch(`/api/public/pincode-lookup/${pin}`, { signal: AbortSignal.timeout(5000) });
    if (!res.ok) throw new Error("api_error");
    const data = await res.json();
    return data.found ? { city: data.city ?? "", state: data.state ?? "" } : null;
  } catch {
    return null;
  }
}

function saveAbandonedCart(
  sessionId: string,
  name: string,
  phone: string,
  address: string,
  pincode: string,
  source: string,
) {
  const digits = normalizePhone(phone);
  if (!isValidIndianMobile(digits)) return;
  fetch("/api/abandoned-cart", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      sessionId,
      name: name.trim() || undefined,
      phone: digits,
      address: address.trim() || undefined,
      pincode: pincode.trim() || undefined,
      source: source || "Website Store",
    }),
    keepalive: true,
  }).catch(() => {});
}

function PinStatusBadge({ status }: { status: PinStatus }) {
  const base: React.CSSProperties = { display: "inline-flex", alignItems: "center", gap: 4, fontSize: 11, fontWeight: 600 };
  if (status === "detecting")
    return (
      <span style={{ ...base, color: "#2563eb" }}>
        <LoaderCircle className="animate-spin" style={{ width: 12, height: 12 }} /> Detecting…
      </span>
    );
  if (status === "pin_ok")
    return (
      <span style={{ ...base, color: "#16a34a" }}>
        <CircleCheckBig style={{ width: 12, height: 12 }} /> Pincode Verified ✓
      </span>
    );
  if (status === "pin_err")
    return (
      <span style={{ ...base, color: "#dc2626" }}>
        <CircleAlert style={{ width: 12, height: 12 }} /> Invalid Pincode
      </span>
    );
  return null;
}

function OrderSuccess({ onClose, pack, customerName, orderId }: { onClose: () => void; pack: Pack; customerName: string; orderId?: string }) {
  const name = (customerName || "").trim();
  return (
    <div
      style={{
        textAlign: "center",
        padding: "26px 20px 20px",
        background: "linear-gradient(180deg, #f0f9f1 0%, #ffffff 40%)",
        borderRadius: 20,
      }}
    >
      <div
        style={{
          width: 92,
          height: 92,
          borderRadius: "50%",
          background: "linear-gradient(135deg, #dcfce7 0%, #bbf7d0 100%)",
          color: "#16a34a",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          margin: "0 auto 14px",
          boxShadow: "0 6px 20px rgba(22,163,74,0.25)",
        }}
      >
        <CircleCheck style={{ width: 52, height: 52 }} />
      </div>
      <h2 style={{ fontSize: 26, fontWeight: 800, color: GREEN, marginBottom: 6, fontFamily: FONT }}>ऑर्डर कन्फर्म! 🎉</h2>
      {name && <p style={{ fontSize: 16, fontWeight: 700, color: "#111827", marginBottom: 4 }}>धन्यवाद {name} जी 🙏</p>}
      <p style={{ fontSize: 14, color: "#374151", lineHeight: 1.5, marginBottom: 10 }}>आपका COD ऑर्डर सफलतापूर्वक प्राप्त हो गया है।</p>
      <div
        style={{
          display: "inline-block",
          background: "#f0f9f1",
          border: `1px solid ${GREEN}30`,
          borderRadius: 10,
          padding: "6px 16px",
          marginBottom: 12,
        }}
      >
        <strong style={{ fontSize: 15, color: "#111827" }}>{pack.label}</strong>
        <span style={{ color: "#6b7280", margin: "0 6px" }}>—</span>
        <strong style={{ fontSize: 15, color: GREEN }}>₹{inr(pack.price)}</strong>
      </div>
      {orderId && (
        <p style={{ fontSize: 12, color: "#6b7280", marginBottom: 12 }}>
          ऑर्डर आईडी: <strong style={{ color: "#374151", letterSpacing: 0.5 }}>{orderId}</strong>
        </p>
      )}
      <div
        style={{
          background: "#eff6ff",
          border: "1px solid #bfdbfe",
          borderRadius: 10,
          padding: "10px 12px",
          marginBottom: 8,
          textAlign: "left",
        }}
      >
        <p style={{ fontSize: 12.5, color: "#1e40af", lineHeight: 1.5, margin: 0 }}>
          📞 हमारी टीम आज या अगले कार्यदिवस में आपके दिए गए मोबाइल नंबर पर ऑर्डर की पुष्टि के लिए कॉल करेगी। कृपया अपना फ़ोन उपलब्ध रखें।
        </p>
      </div>
      <p style={{ fontSize: 12.5, color: "#4b5563", lineHeight: 1.5, marginBottom: 12, textAlign: "left" }}>
        📦 ऑर्डर पुष्टि होने के बाद ही आपका ऑर्डर पैक करके भेजा जाएगा।
      </p>
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          gap: 14,
          flexWrap: "wrap",
          fontSize: 12.5,
          color: GREEN,
          fontWeight: 600,
          marginBottom: 12,
        }}
      >
        <span>📦 100% गोपनीय पैकेजिंग</span>
        <span>🛡️ 7 दिन मनी बैक गारंटी*</span>
      </div>
      <p style={{ fontSize: 10.5, color: "#9ca3af", marginBottom: 12 }}>*शर्तें लागू।</p>
      <button
        onClick={onClose}
        style={{
          width: "100%",
          padding: "12px 0",
          borderRadius: 12,
          fontWeight: 800,
          fontSize: 16,
          background: `linear-gradient(135deg, #C9A14A 0%, ${BRAND_GOLD} 50%, #C9A14A 100%)`,
          color: GREEN,
          border: "none",
          cursor: "pointer",
          fontFamily: FONT,
          marginBottom: 10,
        }}
      >
        ठीक है ✓
      </button>
      <p style={{ fontSize: 11, color: "#6b7280", lineHeight: 1.4, marginBottom: 8 }}>यदि हमारी कॉल छूट जाए, तो इसी नंबर पर वापस कॉल कर सकते हैं।</p>
      <p style={{ fontSize: 10.5, color: "#9ca3af", lineHeight: 1.4, margin: 0 }}>
        यदि आपको तुरंत सहायता चाहिए तो कॉल करें: {SITE.helplineShort}
      </p>
    </div>
  );
}

export default function OrderModal({ open, onClose, bannerUrl }: { open: boolean; onClose: () => void; bannerUrl?: string }) {
  const [packIndex, setPackIndex] = useState(0);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [pincode, setPincode] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [orderId, setOrderId] = useState<string | undefined>();
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [pinStatus, setPinStatus] = useState<PinStatus>("idle");
  const [pinLoading, setPinLoading] = useState(false);
  const [honeypot, setHoneypot] = useState("");

  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const sessionIdRef = useRef("");
  const phoneInputRef = useRef<HTMLInputElement>(null);
  const sourceRef = useRef({ agency: "", visitor: "Direct" });
  const pack = PACKS[packIndex];

  // Resolve session + attribution once on the client.
  useEffect(() => {
    sessionIdRef.current = getCartSessionId();
    sourceRef.current = { agency: getAgencySource(), visitor: getVisitorSource() };
  }, []);

  const websiteSource = () => resolveWebsiteSource(sourceRef.current.agency, sourceRef.current.visitor);

  // Abandoned-cart capture: debounce while typing.
  useEffect(() => {
    if (!open || !(name.trim().length > 0 || phone.replace(/\D/g, "").length > 0)) return;
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      saveAbandonedCart(sessionIdRef.current, name, phone, address, pincode, websiteSource());
    }, 1000);
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [name, phone, address, pincode, open]);

  // Abandoned-cart capture: when tab is hidden / page closed / modal closed.
  const latest = useRef({ name: "", phone: "", address: "", pincode: "" });
  latest.current = { name, phone, address, pincode };
  useEffect(() => {
    if (!open) return;
    const flush = () => {
      const v = latest.current;
      saveAbandonedCart(sessionIdRef.current, v.name, v.phone, v.address, v.pincode, websiteSource());
    };
    const onVisibility = () => {
      if (document.visibilityState === "hidden") flush();
    };
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("pagehide", flush);
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pagehide", flush);
      flush();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  // Open the (slow) database connection while the customer fills in the form.
  useEffect(() => {
    if (open) fetch("/api/orders/warmup", { method: "POST", keepalive: true }).catch(() => {});
  }, [open]);

  // Focus the phone field shortly after opening.
  useEffect(() => {
    if (!open) return;
    const t = setTimeout(() => {
      try {
        phoneInputRef.current?.focus({ preventScroll: true });
      } catch {
        phoneInputRef.current?.focus();
      }
    }, 350);
    return () => clearTimeout(t);
  }, [open]);

  async function onPincodeChange(value: string) {
    const pin = value.replace(/\D/g, "").slice(0, 6);
    setPincode(pin);
    if (pin.length !== 6) {
      if (pinStatus === "pin_ok" || pinStatus === "pin_err") setPinStatus("idle");
      return;
    }
    setPinLoading(true);
    const result = await lookupPincode(pin);
    setPinLoading(false);
    if (result) {
      setCity((c) => c || result.city);
      setState((s) => s || result.state);
      setPinStatus("pin_ok");
      setErrors((e) => ({ ...e, pincode: "" }));
    } else {
      setPinStatus("idle");
    }
  }

  function validate() {
    const next: FieldErrors = {};
    if (!name.trim() || name.trim().length < 2) next.name = "पूरा नाम डालें";
    if (!validMobile(phone)) next.phone = "10 अंकों का मोबाइल नंबर डालें";
    if (!address.trim()) next.address = "पता डालें (शहर का नाम भी मान्य है)";
    if (!pincode.trim() || pincode.replace(/\D/g, "").length !== 6) next.pincode = "6 अंकों का पिनकोड डालें";
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitError(null);
    if (honeypot.trim() || !validate()) return;
    const mobile = validMobile(phone);
    if (!mobile) {
      setSubmitError("Valid 10-digit mobile number enter करें।");
      return;
    }
    if (alreadyOrderedToday(mobile)) {
      setSubmitError(`इस नंबर से आज पहले से ऑर्डर हो चुका है। कल प्रयास करें या ${SITE.helplineSpaced} पर call करें।`);
      return;
    }
    setSubmitting(true);
    try {
      const utm = getUtm();
      let accepted = false;
      let newOrderId: string | undefined;
      try {
        const res = await fetch("/api/orders", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          // The server waits up to 25 s for the database; a retry after this is de-duplicated server-side.
          signal: AbortSignal.timeout(45_000),
          body: JSON.stringify({
            name: name.trim(),
            phone: mobile,
            address: address.trim(),
            pincode: pincode.trim(),
            city: city.trim() || undefined,
            state: state.trim() || undefined,
            quantity: pack.qty,
            product: LP_CONFIG.LP_PRODUCT_NAME,
            source: sourceRef.current.agency || "direct",
            visitorSource: sourceRef.current.visitor,
            websiteSource: websiteSource(),
            landingPageUrl: window.location.href,
            userAgent: navigator.userAgent,
            amount: pack.price,
            utmSource: utm.source || undefined,
            utmCampaign: utm.campaign || undefined,
            utmMedium: utm.medium || undefined,
            cartSessionId: sessionIdRef.current,
            _wurl: "",
          }),
        });
        if (res.ok) {
          const data = await res.json();
          accepted = data.success === true;
          newOrderId = data.orderId || undefined; // empty while the DB is still assigning the RKCRM##### id
        }
      } catch {}
      // Only confirm when the server accepted the order; otherwise let the customer retry or call.
      if (!accepted) throw new Error("Order was not accepted by the server");
      markOrderedToday(mobile);
      setSubmitting(false);
      setOrderId(newOrderId);
      setSuccess(true);
    } catch (err) {
      console.error("[Modal] Submit error:", err);
      setSubmitting(false);
      setSubmitError(`कुछ गलत हुआ। कृपया पुनः प्रयास करें या ${SITE.helplineSpaced} पर call करें।`);
    }
  }

  function close() {
    setSuccess(false);
    setOrderId(undefined);
    setName("");
    setPhone("");
    setAddress("");
    setPincode("");
    setCity("");
    setState("");
    setErrors({});
    setSubmitError(null);
    setPinStatus("idle");
    onClose();
  }

  const inputStyle = (field: keyof FieldErrors): React.CSSProperties => ({
    width: "100%",
    padding: "11px 14px",
    borderRadius: 10,
    border: `1.5px solid ${errors[field] || (field === "pincode" && pinStatus === "pin_err") ? "#ef4444" : "#d1d5db"}`,
    outline: "none",
    fontSize: 17,
    fontFamily: FONT,
    fontWeight: 600,
    color: "#111827",
    boxSizing: "border-box",
    background: "#fff",
  });
  const labelStyle: React.CSSProperties = { fontSize: 13, fontWeight: 600, color: "#374151", display: "block", marginBottom: 4 };
  const errorStyle: React.CSSProperties = { color: "#ef4444", fontSize: 11, marginTop: 2 };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 9999,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "6px",
            background: "rgba(0,0,0,0.65)",
            backdropFilter: "blur(4px)",
          }}
          onClick={close}
        >
          <motion.div
            initial={{ scale: 0.88, opacity: 0, y: 40 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0 }}
            transition={{ type: "spring", stiffness: 300, damping: 26 }}
            style={{
              background: "#fff",
              borderRadius: 20,
              width: "100%",
              maxWidth: 480,
              maxHeight: "95vh",
              overflowY: "auto",
              position: "relative",
              fontFamily: FONT,
              boxShadow: "0 25px 60px rgba(0,0,0,0.35)",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={close}
              style={{
                position: "absolute",
                top: 12,
                right: 12,
                zIndex: 10,
                width: 32,
                height: 32,
                borderRadius: "50%",
                border: "none",
                background: "rgba(0,0,0,0.15)",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <X style={{ width: 16, height: 16, color: "#fff" }} />
            </button>

            {success ? (
              <OrderSuccess onClose={close} pack={pack} customerName={name} orderId={orderId} />
            ) : (
              <>
                <div style={{ borderRadius: "20px 20px 0 0", overflow: "hidden" }}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={bannerUrl || PRODUCT_IMAGES.hero}
                    alt={`${LP_CONFIG.LP_PRODUCT_NAME} Offer`}
                    style={{ width: "100%", display: "block", maxHeight: 200, objectFit: "cover", objectPosition: "top" }}
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = PRODUCT_IMAGES.hero;
                    }}
                  />
                </div>

                <div style={{ padding: "10px 16px 16px" }}>
                  <h2 style={{ fontSize: 17, fontWeight: 700, color: GREEN, margin: "0 0 2px", textAlign: "center" }}>
                    {PACKS.length > 1 ? "अपना पैक चुनें" : "अपना ऑर्डर बुक करें"} — COD उपलब्ध
                  </h2>
                  <p style={{ fontSize: 11, color: "#6b7280", textAlign: "center", margin: "0 0 8px" }}>
                    💰 कोई अग्रिम भुगतान नहीं — डिलीवरी पर भुगतान करें
                  </p>

                  <div
                    style={{
                      background: "#f0f9f1",
                      border: `1px solid ${GREEN}40`,
                      borderRadius: 10,
                      padding: "8px 12px",
                      marginBottom: 12,
                    }}
                  >
                    <div style={{ fontSize: 12.5, fontWeight: 700, color: GREEN, marginBottom: 2 }}>🛡️ 7 दिन की मनी बैक गारंटी</div>
                    <div style={{ fontSize: 11, color: "#4b5563", lineHeight: 1.4 }}>
                      यदि आपको उत्पाद पसंद नहीं आता, तो हमारी शर्तों के अनुसार 7 दिनों के भीतर रिप्लेसमेंट या मनी बैक का विकल्प उपलब्ध है।
                    </div>
                  </div>

                  {PACKS.length > 1 && (
                  <div style={{ display: "flex", gap: 8, marginBottom: 20 }}>
                    {PACKS.map((p, i) => {
                      const selected = i === packIndex;
                      return (
                        <button
                          key={p.qty}
                          type="button"
                          onClick={() => setPackIndex(i)}
                          style={{
                            flex: 1,
                            padding: "7px 5px",
                            borderRadius: 12,
                            cursor: "pointer",
                            border: selected ? `2.5px solid ${GREEN}` : "2px solid #e5e7eb",
                            background: selected ? "#f0f7f1" : "#fafafa",
                            position: "relative",
                            textAlign: "center",
                            transition: "all 0.18s",
                          }}
                        >
                          {p.tag && (
                            <span
                              style={{
                                position: "absolute",
                                top: -10,
                                left: "50%",
                                transform: "translateX(-50%)",
                                background: p.tag === "Best Seller" ? "#ef4444" : GREEN,
                                color: "#fff",
                                fontSize: 9,
                                fontWeight: 700,
                                borderRadius: 20,
                                padding: "2px 8px",
                                whiteSpace: "nowrap",
                              }}
                            >
                              {p.tag}
                            </span>
                          )}
                          <div style={{ fontSize: 11, fontWeight: 700, color: selected ? GREEN : "#374151", marginTop: p.tag ? 4 : 0 }}>
                            {p.label}
                          </div>
                          <div style={{ fontSize: 15, fontWeight: 800, color: GREEN, lineHeight: 1.2 }}>₹{inr(p.price)}</div>
                          <div style={{ fontSize: 10, color: "#6b7280", marginTop: 2 }}>{p.desc}</div>
                        </button>
                      );
                    })}
                  </div>
                  )}

                  <div
                    style={{
                      background: `linear-gradient(135deg, ${GREEN}15, ${BRAND_GOLD}30)`,
                      borderRadius: 10,
                      padding: "10px 14px",
                      marginBottom: 16,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      border: `1px solid ${GREEN}30`,
                    }}
                  >
                    <span style={{ fontSize: 13, color: GREEN, fontWeight: 600 }}>
                      {pack.label} — {pack.desc}
                    </span>
                    <span style={{ fontSize: 17, fontWeight: 800, color: GREEN }}>₹{inr(pack.price)}</span>
                  </div>

                  <form onSubmit={onSubmit} noValidate>
                    {/* Honeypot field for bots */}
                    <div aria-hidden="true" style={{ position: "absolute", left: "-9999px", width: 1, height: 1, overflow: "hidden" }}>
                      <label htmlFor="wurl_trap">Website</label>
                      <input
                        id="wurl_trap"
                        type="text"
                        name="_wurl"
                        value={honeypot}
                        onChange={(e) => setHoneypot(e.target.value)}
                        tabIndex={-1}
                        autoComplete="off"
                      />
                    </div>

                    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                      <div>
                        <label style={labelStyle}>पूरा नाम *</label>
                        <input
                          type="text"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder="जैसे: राहुल शर्मा"
                          style={inputStyle("name")}
                        />
                        {errors.name && <p style={errorStyle}>{errors.name}</p>}
                      </div>

                      <div>
                        <label style={labelStyle}>मोबाइल नंबर * (10 अंक)</label>
                        <div style={{ position: "relative" }}>
                          <span
                            style={{
                              position: "absolute",
                              left: 14,
                              top: "50%",
                              transform: "translateY(-50%)",
                              fontSize: 17,
                              fontWeight: 700,
                              color: "#374151",
                            }}
                          >
                            +91
                          </span>
                          <input
                            ref={phoneInputRef}
                            type="tel"
                            value={phone}
                            onChange={(e) => setPhone(normalizePhone(e.target.value))}
                            maxLength={17}
                            inputMode="numeric"
                            placeholder="98765 43210"
                            style={{ ...inputStyle("phone"), paddingLeft: 48 }}
                          />
                        </div>
                        {errors.phone && <p style={errorStyle}>{errors.phone}</p>}
                      </div>

                      <div>
                        <label style={labelStyle}>पूरा पता *</label>
                        <textarea
                          rows={2}
                          value={address}
                          onChange={(e) => setAddress(e.target.value)}
                          placeholder="घर/फ्लैट नंबर, गली, मोहल्ला, शहर"
                          style={{ ...inputStyle("address"), resize: "none" }}
                        />
                        {errors.address && <p style={errorStyle}>{errors.address}</p>}
                      </div>

                      <div>
                        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 4 }}>
                          <label style={{ fontSize: 13, fontWeight: 600, color: "#374151" }}>पिनकोड * (6 अंक)</label>
                          {pinStatus !== "idle" && <PinStatusBadge status={pinStatus} />}
                        </div>
                        <div style={{ position: "relative" }}>
                          {pinStatus === "detecting" && (
                            <MapPin
                              style={{
                                position: "absolute",
                                left: 12,
                                top: "50%",
                                transform: "translateY(-50%)",
                                width: 14,
                                height: 14,
                                color: "#2563eb",
                              }}
                            />
                          )}
                          <input
                            type="text"
                            inputMode="numeric"
                            value={pincode}
                            onChange={(e) => onPincodeChange(e.target.value)}
                            maxLength={6}
                            placeholder={pinStatus === "detecting" ? "Detecting…" : "जैसे: 110001"}
                            style={{ ...inputStyle("pincode"), paddingRight: pinLoading ? 38 : undefined }}
                          />
                          {pinLoading && (
                            <LoaderCircle
                              className="animate-spin"
                              style={{
                                position: "absolute",
                                right: 12,
                                top: "50%",
                                transform: "translateY(-50%)",
                                width: 14,
                                height: 14,
                                color: "#9ca3af",
                              }}
                            />
                          )}
                        </div>
                        {errors.pincode && <p style={errorStyle}>{errors.pincode}</p>}
                      </div>
                    </div>

                    {submitError && (
                      <div
                        style={{
                          marginTop: 12,
                          padding: "10px 14px",
                          borderRadius: 10,
                          background: "#fef2f2",
                          border: "1px solid #fecaca",
                          color: "#b91c1c",
                          fontSize: 13,
                          display: "flex",
                          alignItems: "flex-start",
                          gap: 8,
                        }}
                      >
                        <CircleAlert style={{ width: 16, height: 16, flexShrink: 0, marginTop: 1 }} />
                        {submitError}
                      </div>
                    )}

                    <div
                      style={{
                        display: "flex",
                        gap: 10,
                        marginTop: 14,
                        marginBottom: 14,
                        fontSize: 11,
                        color: "#4b5563",
                        justifyContent: "center",
                      }}
                    >
                      {["🚚 Free Delivery", "📦 Secret Packing", "✅ COD Available"].map((t) => (
                        <span
                          key={t}
                          style={{ background: "#f9fafb", border: "1px solid #e5e7eb", borderRadius: 20, padding: "4px 10px", fontWeight: 600 }}
                        >
                          {t}
                        </span>
                      ))}
                    </div>

                    <button
                      type="submit"
                      disabled={submitting}
                      style={{
                        width: "100%",
                        padding: "14px 0",
                        borderRadius: 14,
                        border: "none",
                        background: submitting ? "#9ca3af" : GREEN,
                        color: "#fff",
                        fontSize: 16,
                        fontWeight: 700,
                        cursor: submitting ? "not-allowed" : "pointer",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: 8,
                        fontFamily: FONT,
                        transition: "all 0.2s",
                      }}
                    >
                      {submitting ? (
                        <>
                          <LoaderCircle className="animate-spin" style={{ width: 18, height: 18 }} />
                          Order Place हो रहा है...
                        </>
                      ) : (
                        <>🛒 ₹{inr(pack.price)} — COD Order करें</>
                      )}
                    </button>
                    <p style={{ textAlign: "center", fontSize: 11, color: "#9ca3af", marginTop: 8 }}>
                      आपका ऑर्डर बुक हो गया है। आज या कल में हमारी टीम कॉल बैक करेगी।
                    </p>
                  </form>
                </div>
              </>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
