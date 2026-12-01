import { FONT } from "@/lib/config";

export default function AnnouncementBar() {
  return (
    <div style={{ padding: "6px 0", background: "#fff", borderBottom: "1px solid #eee", overflow: "hidden" }}>
      <div style={{ maxWidth: "100%", margin: "0 auto", padding: "0 max(16px, 4%)" }}>
        <p style={{ margin: 0, textAlign: "center", fontSize: 13, fontFamily: FONT, color: "#333" }}>
          {"🌿 Free Shipping on All Orders  |  Cash on Delivery Available  |  100% Ayurvedic"}
        </p>
      </div>
    </div>
  );
}
