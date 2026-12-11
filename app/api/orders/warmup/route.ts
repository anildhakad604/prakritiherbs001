import { NextResponse } from "next/server";
import { getPool } from "@/lib/db";

/** Logins to the DB take 5–45 s+, so the order form calls this when it opens, while the customer types. */
export const maxDuration = 90;

export async function POST() {
  try {
    await getPool();
    return NextResponse.json({ ready: true });
  } catch {
    return NextResponse.json({ ready: false }, { status: 503 });
  }
}
