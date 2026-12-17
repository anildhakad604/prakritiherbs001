import { BRAND_GREEN, FONT, LP_CONFIG, SITE } from "@/lib/config";

const linkStyle: React.CSSProperties = { color: "#ddd", textDecoration: "none", fontSize: 13.5 };
const headingStyle: React.CSSProperties = { color: "#fff", fontWeight: 700, marginBottom: 6, marginTop: 0, fontSize: 12 };
const lineStyle: React.CSSProperties = { margin: "2px 0", fontSize: 12, color: "#ddd" };

export default function Footer() {
  const phone = LP_CONFIG.LP_CONTACT_PHONE;
  const email = LP_CONFIG.LP_CONTACT_EMAIL;

  return (
    <footer
      style={{
        background: BRAND_GREEN,
        color: "#ddd",
        padding: "20px 0 12px",
        fontFamily: FONT,
        textTransform: "uppercase",
      }}
    >
      <style>
        {
          "@keyframes phShine{0%{background-position:-150% center}100%{background-position:150% center}}.ph-callnum{font-size:19px;font-weight:800;letter-spacing:0.5px;text-decoration:none;white-space:nowrap;background:linear-gradient(90deg,#b8860b 0%,#ffe9a8 22%,#fff7da 50%,#ffe9a8 78%,#b8860b 100%);background-size:200% auto;-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;animation:phShine 2.6s linear infinite}"
        }
      </style>
      <div style={{ maxWidth: "100%", margin: "0 auto", padding: "0 max(16px, 4%)" }}>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 18, marginBottom: 14, alignItems: "flex-start" }}>
          <div style={{ flex: "1 1 260px", minWidth: 220 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={SITE.logoMark}
                alt={SITE.brandName}
                style={{ width: 46, height: 46, objectFit: "contain", background: "#fff", borderRadius: 10, padding: 3 }}
              />
              <h4 style={{ color: "#fff", fontWeight: 700, margin: 0, fontSize: 13 }}>{SITE.brandNameHindi}</h4>
            </div>
            <p style={lineStyle}>
              📞 Support:{" "}
              <a href={`tel:${phone}`} className="ph-callnum">
                {phone}
              </a>
            </p>
            {SITE.secondaryPhone && (
              <p style={lineStyle}>
                📞 Support:{" "}
                <a href={`tel:${SITE.secondaryPhoneTel}`} className="ph-callnum">
                  {SITE.secondaryPhone}
                </a>
              </p>
            )}
            <p style={lineStyle}>
              <a href={`mailto:${email}`} style={linkStyle}>
                {email}
              </a>
            </p>
          </div>

          <div style={{ flex: "1 1 240px", display: "flex", flexWrap: "wrap", gap: 18 }}>
            <div style={{ flex: "1 1 100px" }}>
              <h4 style={headingStyle}>MENU</h4>
              <div style={{ display: "flex", flexDirection: "column", gap: 3 }}>
                {[
                  ["Home", "/"],
                  ["Shop", "/"],
                  ["Contact", "/contact"],
                ].map(([label, href]) => (
                  <a key={label} href={href} style={linkStyle}>
                    {label}
                  </a>
                ))}
              </div>
            </div>
            <div style={{ flex: "1 1 130px" }}>
              <h4 style={headingStyle}>POLICY</h4>
              <div style={{ display: "flex", flexDirection: "column", gap: 3 }}>
                {[
                  ["Privacy", "/privacy"],
                  ["Refund", "/refund"],
                  ["Shipping", "/shipping"],
                  ["Terms", "/terms"],
                ].map(([label, href]) => (
                  <a key={label} href={href} style={linkStyle}>
                    {label}
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div style={{ textAlign: "center", paddingTop: 8, borderTop: "1px solid rgba(255,255,255,0.15)" }}>
          <p style={{ color: "#ccc", fontSize: 10.5, margin: 0 }}>
            © 2026 {SITE.brandName} · GSTIN: {SITE.gstin}
          </p>
        </div>
      </div>
    </footer>
  );
}
