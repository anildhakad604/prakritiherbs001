import { NextResponse } from "next/server";
import { LP_CONFIG } from "@/lib/config";

export async function GET() {
  return NextResponse.json({ success: true, config: LP_CONFIG });
}
