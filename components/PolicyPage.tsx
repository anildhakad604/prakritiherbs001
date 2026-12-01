import Link from "next/link";
import { POLICIES, type PolicySlug } from "@/lib/policies";

export default function PolicyPage({ slug }: { slug: PolicySlug }) {
  const policy = POLICIES[slug];

  return (
    <div className="min-h-screen bg-white">
      <header className="bg-[#1B5E20] text-white">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 py-6">
          <Link href="/" className="text-sm text-white/80 hover:text-white">
            ← Home
          </Link>
          <h1 className="mt-3 text-2xl sm:text-3xl font-extrabold">{policy.title}</h1>
          <p className="mt-1 text-sm text-white/80">RoyalVeda Healthcare</p>
        </div>
      </header>
      <main className="max-w-3xl mx-auto px-4 sm:px-6 py-8">
        <article className="whitespace-pre-line text-[15px] leading-relaxed text-gray-800">{policy.content}</article>
        <div className="mt-10 border-t border-gray-200 pt-6 text-sm text-gray-600">
          <p className="font-semibold text-gray-800">Sampark</p>
          <p className="mt-1">RoyalVeda Healthcare</p>
          <p>
            Email:{" "}
            <a className="text-emerald-700 underline" href="mailto:help@royalvedahealthcare.com">
              help@royalvedahealthcare.com
            </a>
          </p>
          <p>
            Phone / WhatsApp:{" "}
            <a className="text-emerald-700 underline" href="tel:+918968122246">
              +91 89681 22246
            </a>
          </p>
        </div>
        <nav className="mt-8 flex flex-wrap gap-x-5 gap-y-2 text-sm text-emerald-700">
          <Link href="/disclaimer" className="underline">Disclaimer</Link>
          <Link href="/terms" className="underline">Terms &amp; Conditions</Link>
          <Link href="/privacy" className="underline">Privacy Policy</Link>
          <Link href="/refund" className="underline">Refund Policy</Link>
          <Link href="/data-deletion" className="underline">Data Deletion</Link>
        </nav>
      </main>
    </div>
  );
}
