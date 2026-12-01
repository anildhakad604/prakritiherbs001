import { NextResponse } from "next/server";

/** Looks up city/state for an Indian pincode via India Post's public API. */
export async function GET(_req: Request, { params }: { params: Promise<{ pincode: string }> }) {
  const { pincode } = await params;
  if (!/^\d{6}$/.test(pincode)) return NextResponse.json({ found: false });
  try {
    const res = await fetch(`https://api.postalpincode.in/pincode/${pincode}`, {
      signal: AbortSignal.timeout(4000),
      next: { revalidate: 86400 },
    });
    const data = await res.json();
    const office = data?.[0]?.Status === "Success" ? data[0].PostOffice?.[0] : null;
    if (!office) return NextResponse.json({ found: false });
    return NextResponse.json({ found: true, city: office.District ?? "", state: office.State ?? "" });
  } catch {
    return NextResponse.json({ found: false });
  }
}
