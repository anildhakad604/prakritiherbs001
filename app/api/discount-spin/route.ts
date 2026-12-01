import { NextResponse } from "next/server";
import { appendRecord } from "@/lib/store";
import { validMobile } from "@/lib/utils";

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const name = String(body.name ?? "").trim();
  const phone = validMobile(body.phone);
  if (!name) return NextResponse.json({ error: "नाम डालें" }, { status: 400 });
  if (!phone) return NextResponse.json({ error: "10 अंकों का मोबाइल नंबर डालें" }, { status: 400 });
  await appendRecord("discount-leads", { name, phone, discount: "10%" });
  return NextResponse.json({ success: true });
}
