import type { Metadata, Viewport } from "next";
import jsonLd from "@/lib/jsonld.json";
import "./original.css";

const SITE_URL = "https://prakritiherbs.in";
const OG_IMAGE = `${SITE_URL}/images/og-sutra-gold.jpg`;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title:
    "SUTRA GOLD+ | Best Ayurvedic Supplement for Men | Stamina, Vitality & Strength | RoyalVeda Healthcare",
  description:
    "Buy SUTRA GOLD+ - India's premium Ayurvedic men's wellness supplement with 18+ powerful herbs including Shilajit, Ashwagandha & Safed Musli. GMP Certified, 100% Natural, Zero Side Effects. COD Available. Price ₹999. Free Shipping Pan-India. Supports stamina, energy & testosterone balance naturally.",
  keywords:
    "ayurvedic supplement for men, best stamina booster India, shilajit ashwagandha capsules, men vitality supplement, SUTRA GOLD+, RoyalVeda Healthcare, GMP certified herbal supplement, COD ayurvedic supplement, natural testosterone booster India, ayurvedic medicine for men, herbal capsules men, safed musli supplement",
  authors: [{ name: "RoyalVeda Healthcare" }],
  robots: "index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1",
  alternates: {
    canonical: "/",
    languages: { hi: "/", en: "/", "x-default": "/" },
  },
  openGraph: {
    type: "website",
    title: "SUTRA GOLD+ | Best Ayurvedic Supplement for Men | RoyalVeda Healthcare",
    description:
      "SUTRA GOLD+ — 18+ Powerful Ayurvedic Herbs. Shilajit, Ashwagandha, Safed Musli. GMP Certified. 100% Natural. Zero Side Effects. Price ₹999. COD Available across India. Supports stamina, vitality & energy naturally.",
    url: `${SITE_URL}/`,
    siteName: "RoyalVeda Healthcare",
    locale: "hi_IN",
    alternateLocale: ["en_IN"],
    images: [
      {
        url: OG_IMAGE,
        width: 1200,
        height: 630,
        alt: "SUTRA GOLD+ - Premium Ayurvedic Supplement for Men by RoyalVeda Healthcare",
        type: "image/jpeg",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "SUTRA GOLD+ | Best Ayurvedic Supplement for Men | RoyalVeda Healthcare",
    description:
      "18+ Powerful Ayurvedic Herbs — Shilajit, Ashwagandha, Safed Musli. GMP Certified. ₹999. COD Available Pan-India.",
    images: [{ url: OG_IMAGE, alt: "SUTRA GOLD+ Ayurvedic Supplement by RoyalVeda Healthcare" }],
  },
  icons: {
    icon: [
      { url: "/favicon.ico", type: "image/x-icon" },
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
      { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180" }],
  },
  other: {
    language: "Hindi, English",
    "geo.region": "IN-RJ",
    "geo.placename": "Jaipur, Rajasthan, India",
    "og:type": "product",
    "product:price:amount": "999",
    "product:price:currency": "INR",
    "product:availability": "in stock",
    "product:brand": "RoyalVeda Healthcare",
    "product:category": "Ayurvedic Supplement",
    "product:condition": "new",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="hi" prefix="og: https://ogp.me/ns#">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,400;0,9..40,500;0,9..40,600;0,9..40,700;1,9..40,400&family=Playfair+Display:ital,wght@0,400;0,500;0,600;0,700;1,400;1,600&display=swap"
        />
        <link rel="preload" as="image" href="/images/product-hero-v4.jpg" fetchPriority="high" />
        {jsonLd.map((schema, i) => (
          <script
            key={i}
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
          />
        ))}
      </head>
      <body>{children}</body>
    </html>
  );
}
