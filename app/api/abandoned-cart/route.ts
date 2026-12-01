import { NextResponse } from "next/server";
import { appendRecord } from "@/lib/store";
import { validMobile } from "@/lib/utils";

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const phone = validMobile(body.phone);
  if (!phone) return NextResponse.json({ success: false }, { status: 400 });
  await appendRecord("abandoned-carts", { ...body, phone });
  return NextResponse.json({ success: true });
}
