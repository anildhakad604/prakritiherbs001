"use client";

import { Fragment, useState } from "react";
import { FONT, LP_CONFIG, MRP, PRICE, SAVE_PERCENT, inr, openOrderModal } from "@/lib/config";
import { PRODUCT_COPY, PRODUCT_IMAGES } from "@/lib/product";
import { useCountdown } from "@/lib/useCountdown";
import UpiPaymentModal from "./UpiPaymentModal";

const bodyText: React.CSSProperties = { fontFamily: FONT, color: "#444", lineHeight: 1.8 };

const blackCta: React.CSSProperties = {
  fontFamily: "Arial, Helvetica, sans-serif",
  background: "#000",
  color: "#fff",
  padding: "16px 20px",
  width: "100%",
  border: "none",
  borderRadius: 100,
  boxShadow: "rgba(0,0,0,0.3) 0 2px 7px",
  cursor: "pointer",
  fontSize: 16,
  fontWeight: 600,
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  gap: 10,
};

function Img({ src, style }: { src: string; style: React.CSSProperties }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt="" loading="lazy" decoding="async" style={style} />;
}

/** A bold heading line followed by one line per entry, in the body-text style. */
function CopyBlock({ title, lines }: { title: string; lines: string[] }) {
  return (
    <p style={{ ...bodyText, marginBottom: 16 }}>
      <strong style={{ color: "#000" }}>{title}</strong>
      {lines.map((line, i) => (
        <Fragment key={i}>
          <br />
          {line}
        </Fragment>
      ))}
    </p>
  );
}

export default function ProductSection() {
  const [upiOpen, setUpiOpen] = useState(false);
  const [applied, setApplied] = useState(false);
  const { h, m, s } = useCountdown(24);
  const productName = LP_CONFIG.LP_PRODUCT_NAME;

  const applyCoupon = () => {
    setApplied(true);
    setTimeout(() => setApplied(false), 1400);
  };

  const units = [
    { val: h, label: "hours" },
    { val: m, label: "mins" },
    { val: s, label: "secs" },
  ];

  return (
    <section style={{ padding: "40px 0" }}>
      <div style={{ maxWidth: "100%", margin: "0 auto", padding: "0 max(16px, 4%)" }}>
        <div style={{ display: "flex", flexWrap: "wrap" }}>
          <div className="product-left-col">
            <div className="sticky-product-img">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={PRODUCT_IMAGES.hero}
                alt={`${productName} - VigorKing Power Oil + Power Capsule - 100% Ayurvedic Herbs`}
                fetchPriority="high"
                loading="eager"
                decoding="sync"
                style={{ width: "100%", borderRadius: 12, display: "block" }}
              />
            </div>
          </div>

          <div className="product-right-col">
            <h2
              style={{
                fontFamily: FONT,
                textAlign: "center",
                marginBottom: 16,
                fontSize: "clamp(20px, 5vw, 28px)",
                color: "#000",
                lineHeight: 1.4,
              }}
            >
              {productName} — {LP_CONFIG.LP_HERO_HEADLINE}
            </h2>

            <div style={{ textAlign: "center", marginBottom: 4 }}>
              <span style={{ fontFamily: FONT, fontSize: 22, fontWeight: 700, color: "#000", marginRight: 10 }}>Rs. {inr(PRICE)}.00</span>
              <span style={{ fontFamily: FONT, fontSize: 17, textDecoration: "line-through", color: "#bbb" }}>Rs. {inr(MRP)}.00</span>
            </div>
            <p style={{ textAlign: "center", color: "#777", fontSize: 12, letterSpacing: 1, fontFamily: FONT, marginBottom: 20 }}>
              Taxes included.
            </p>

            <div style={{ marginBottom: 24 }}>
              <button
                onClick={openOrderModal}
                style={{ ...blackCta, transition: "transform 0.2s", position: "relative" }}
                onMouseEnter={(e) => (e.currentTarget.style.transform = "translateY(-2px)")}
                onMouseLeave={(e) => (e.currentTarget.style.transform = "translateY(0)")}
              >
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" style={{ width: 26, height: 26, flexShrink: 0 }}>
                  <path
                    fill="currentColor"
                    d="M15.55 13c.75 0 1.41-.41 1.75-1.03l3.58-6.49c.37-.66-.11-1.48-.87-1.48H5.21l-.94-2H1v2h2l3.6 7.59-1.35 2.44C4.52 15.37 5.48 17 7 17h12v-2H7l1.1-2h7.45zM6.16 6h12.15l-2.76 5H8.53L6.16 6zM7 18c-1.1 0-1.99.9-1.99 2S5.9 22 7 22s2-.9 2-2-.9-2-2-2zm10 0c-1.1 0-1.99.9-1.99 2s.89 2 1.99 2 2-.9 2-2-.9-2-2-2z"
                  />
                </svg>
                {LP_CONFIG.LP_CTA_PRIMARY_TEXT} — Cash on Delivery
              </button>
            </div>

            <div style={{ marginBottom: 24, textAlign: "center" }}>
              <button
                type="button"
                onClick={() => setUpiOpen(true)}
                style={{
                  display: "block",
                  width: "100%",
                  padding: "13px 20px",
                  background: "linear-gradient(135deg, #e6cf73 0%, #d4b856 100%)",
                  color: "#2d2d2d",
                  border: "none",
                  borderRadius: 100,
                  fontSize: 14,
                  fontWeight: 700,
                  fontFamily: FONT,
                  textDecoration: "none",
                  boxShadow: "0 2px 8px rgba(214,184,86,0.4)",
                  cursor: "pointer",
                  letterSpacing: 0.3,
                  boxSizing: "border-box",
                }}
              >
                💳 Pay Online &amp; Get 10% Extra Discount
              </button>
              <UpiPaymentModal open={upiOpen} onClose={() => setUpiOpen(false)} />
              <p style={{ margin: "6px 0 0", fontSize: 11, color: "#888", fontFamily: FONT }}>
                UPI / Debit Card / Credit Card / Net Banking
              </p>
            </div>

            <div style={{ textAlign: "center", padding: "24px 16px", color: "#000", marginBottom: 8 }}>
              <h4 style={{ fontFamily: FONT, fontSize: 18, fontWeight: 600, marginBottom: 14 }}>Hurry up! Sale Ends in</h4>
              <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: 12, marginBottom: 18 }}>
                {units.map(({ val, label }, i) => (
                  <Fragment key={label}>
                    <div style={{ textAlign: "center", lineHeight: 1 }}>
                      <span suppressHydrationWarning style={{ display: "block", fontSize: 36, fontWeight: 700, fontFamily: FONT, lineHeight: 1 }}>
                        {val}
                      </span>
                      <span style={{ fontSize: 12, color: "#555", fontFamily: FONT }}>{label}</span>
                    </div>
                    {i < 2 && <span style={{ fontSize: 28, fontWeight: 600, marginTop: -10, fontFamily: FONT }}>:</span>}
                  </Fragment>
                ))}
              </div>
              <button
                onClick={applyCoupon}
                style={{
                  display: "inline-flex",
                  justifyContent: "center",
                  alignItems: "center",
                  position: "relative",
                  background: applied ? "#000" : "transparent",
                  border: `1px dashed ${applied ? "#000" : "#bbb"}`,
                  padding: "10px 25px",
                  borderRadius: 10,
                  fontSize: 14,
                  fontWeight: 800,
                  fontFamily: FONT,
                  cursor: "pointer",
                  overflow: "hidden",
                  transition: "all 0.3s ease",
                  minWidth: 140,
                }}
              >
                {applied ? (
                  <span style={{ color: "#fff", fontFamily: FONT }}>✓ Applied!</span>
                ) : (
                  <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src="/new-images/badge-percent-filled.svg" alt="" style={{ width: 18, height: 18 }} />
                    Save {SAVE_PERCENT}%
                  </span>
                )}
              </button>
            </div>

            <h3 style={{ fontFamily: FONT, fontSize: 22, fontWeight: 700, color: "#000", marginTop: 8, marginBottom: 12 }}>Benefits</h3>
            <p style={{ ...bodyText, marginBottom: 12 }}>
              {PRODUCT_COPY.intro.map((line, i) => (
                <Fragment key={i}>
                  {i > 0 && <br />}
                  {line}
                </Fragment>
              ))}
            </p>
            <CopyBlock title={PRODUCT_COPY.benefits.title} lines={PRODUCT_COPY.benefits.items} />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
              <Img src={PRODUCT_IMAGES.packShot} style={{ width: "100%", borderRadius: 8 }} />
              <Img src={PRODUCT_IMAGES.benefits} style={{ width: "100%", borderRadius: 8 }} />
            </div>
            <CopyBlock title={PRODUCT_COPY.formula.title} lines={[PRODUCT_COPY.formula.text]} />
            <Img src={PRODUCT_IMAGES.ingredients} style={{ width: "100%", borderRadius: 8, marginBottom: 12 }} />
            <CopyBlock title={PRODUCT_COPY.usage.title} lines={[...PRODUCT_COPY.usage.items, PRODUCT_COPY.usage.text]} />
            <Img src={PRODUCT_IMAGES.usage} style={{ width: "100%", borderRadius: 8, marginBottom: 12 }} />
            <CopyBlock title={PRODUCT_COPY.forWhom.title} lines={PRODUCT_COPY.forWhom.items} />

            <h2 style={{ fontFamily: FONT, fontSize: 24, fontWeight: 700, color: "#000", marginBottom: 10 }}>{PRODUCT_COPY.whyChoose.title}</h2>
            <p style={{ ...bodyText, marginBottom: 16 }}>
              {PRODUCT_COPY.whyChoose.items.map((line, i) => (
                <Fragment key={i}>
                  {i > 0 && <br />}
                  {line}
                </Fragment>
              ))}
            </p>
            <p style={{ fontFamily: FONT, color: "#777", fontSize: 13, lineHeight: 1.6, marginBottom: 16 }}>
              <strong>{PRODUCT_COPY.note.title}</strong> {PRODUCT_COPY.note.text}
            </p>

            <button onClick={openOrderModal} style={{ ...blackCta, marginBottom: 12 }}>
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" style={{ width: 24, height: 24, flexShrink: 0 }}>
                <path
                  fill="currentColor"
                  d="M19.5 8H17V6c0-1.1-.9-2-2-2H3c-1.1 0-2 .9-2 2v9c0 1.1.9 2 2 2 0 1.66 1.34 3 3 3s3-1.34 3-3h6c0 1.66 1.34 3 3 3s3-1.34 3-3h1c.55 0 1-.45 1-1v-3.33c0-.43-.14-.85-.4-1.2L20.3 8.4c-.19-.25-.49-.4-.8-.4zM6 18c-.55 0-1-.45-1-1s.45-1 1-1 1 .45 1 1-.45 1-1 1zm13.5-8.5l1.96 2.5H17V9.5h2.5zM18 18c-.55 0-1-.45-1-1s.45-1 1-1 1 .45 1 1-.45 1-1 1z"
                />
              </svg>
              COMPLETE ORDER — ₹{inr(PRICE)}.00
            </button>
          </div>
        </div>
      </div>

      <style>{`
        .mobile-sticky-cta {
          position: fixed;
          left: 0;
          bottom: 0;
          width: 100%;
          z-index: 9999;
          display: none;
          padding: 10px 12px calc(10px + env(safe-area-inset-bottom));
          box-sizing: border-box;
          pointer-events: none;
        }
        .mobile-sticky-cta button {
          width: 100%;
          border: none;
          border-radius: 14px;
          background: #000;
          color: #fff;
          font-size: 18px;
          font-weight: 800;
          line-height: 1.2;
          padding: 16px 18px;
          box-shadow: 0 10px 28px rgba(0, 0, 0, 0.35), 0 0 18px rgba(212, 184, 86, 0.18);
          position: relative;
          overflow: hidden;
          pointer-events: auto;
        }
        .mobile-sticky-cta button::before {
          content: "";
          position: absolute;
          top: -20%;
          right: -45%;
          width: 35%;
          height: 140%;
          background: linear-gradient(90deg, transparent 0%, rgba(255, 216, 112, 0.15) 20%, rgba(255, 236, 170, 0.95) 50%, rgba(255, 216, 112, 0.15) 80%, transparent 100%);
          transform: rotate(18deg);
          filter: blur(1px);
          animation: goldenShine 2.8s linear infinite;
        }
        .mobile-sticky-cta button::after {
          content: "";
          position: absolute;
          inset: 0;
          border-radius: inherit;
          box-shadow: inset 0 0 0 1px rgba(255, 221, 122, 0.15);
          pointer-events: none;
        }
        @keyframes goldenShine {
          0% { transform: translateX(0) rotate(18deg); opacity: 0; }
          10% { opacity: 1; }
          100% { transform: translateX(-360%) rotate(18deg); opacity: 0; }
        }
        @media (max-width: 991px) {
          .mobile-sticky-cta {
            display: block;
          }
        }
        .product-left-col {
          width: 100%;
          min-width: 0;
        }
        .product-right-col {
          width: 100%;
          min-width: 0;
        }
        @media (min-width: 992px) {
          .product-left-col {
            width: 58%;
            flex: 0 0 58%;
          }
          .product-right-col {
            width: 42%;
            flex: 0 0 42%;
            padding-left: 24px;
          }
          .sticky-product-img {
            position: sticky;
            top: 80px;
          }
        }
      `}</style>

      <div className="mobile-sticky-cta">
        <button type="button" onClick={openOrderModal} aria-label="Place Order Now">
          {LP_CONFIG.LP_CTA_PRIMARY_TEXT} ₹{inr(PRICE)} COD
        </button>
      </div>
    </section>
  );
}
