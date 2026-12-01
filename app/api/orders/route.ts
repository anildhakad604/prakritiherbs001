import { NextResponse } from "next/server";
import { appendRecord } from "@/lib/store";
import { validMobile } from "@/lib/utils";

export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ success: false, error: "Invalid JSON" }, { status: 400 });
  }

  // Honeypot: bots fill the hidden field — pretend success, store nothing.
  if (typeof body._wurl === "string" && body._wurl.trim()) {
    return NextResponse.json({ success: true, orderId: `SG${Date.now().toString().slice(-8)}` });
  }

  const name = String(body.name ?? "").trim();
  const phone = validMobile(body.phone);
  const address = String(body.address ?? "").trim();
  const pincode = String(body.pincode ?? "").replace(/\D/g, "");
  if (name.length < 2 || !phone || !address || pincode.length !== 6) {
    return NextResponse.json({ success: false, error: "Missing or invalid fields" }, { status: 400 });
  }

  const orderId = `SG${Date.now().toString().slice(-8)}${Math.floor(Math.random() * 90 + 10)}`;
  await appendRecord("orders", { ...body, name, phone, address, pincode, orderId, status: "new" });
  return NextResponse.json({ success: true, orderId });
}
