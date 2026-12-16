import type { Metadata, Viewport } from "next";
import { LP_CONFIG, PRICE, SITE, inr } from "@/lib/config";
import jsonLd from "@/lib/jsonld.json";
import { PRODUCT_IMAGES } from "@/lib/product";
import "./original.css";

const META_PIXEL_ID = "1639208610854471";

const META_PIXEL_SCRIPT = `!function(f,b,e,v,n,t,s)
{if(f.fbq)return;n=f.fbq=function(){n.callMethod?
n.callMethod.apply(n,arguments):n.queue.push(arguments)};
if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
n.queue=[];t=b.createElement(e);t.async=!0;
t.src=v;s=b.getElementsByTagName(e)[0];
s.parentNode.insertBefore(t,s)}(window, document,'script',
'https://connect.facebook.net/en_US/fbevents.js');
fbq('init', '${META_PIXEL_ID}');
fbq('track', 'PageView');`;

const SITE_URL = SITE.url;
const OG_IMAGE = `${SITE_URL}${PRODUCT_IMAGES.hero}`;
const PRODUCT = LP_CONFIG.LP_PRODUCT_NAME;
const TITLE = `${PRODUCT} | VigorKing Power Oil + Power Capsule | ${SITE.brandName}`;
const DESCRIPTION = `Buy ${PRODUCT} — VigorKing Power Oil (15 ml) + VigorKing Power Capsule (30 capsules) by ${SITE.brandName}. 100% Ayurvedic, made with natural herbs like Ashwagandha, Shilajit, Safed Musli, Kaunch Beej and Shatavari. Packs from ₹${inr(PRICE)} (1-month course). Cash on Delivery & free shipping across India.`;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: TITLE,
  description: DESCRIPTION,
  keywords:
    "Rishikul VigorKing Combo, VigorKing Power Oil, VigorKing Power Capsule, RishiKul Herbs, ayurvedic stamina capsule, ashwagandha shilajit safed musli, ayurvedic oil for men, herbal wellness combo, COD ayurvedic product",
  authors: [{ name: SITE.brandName }],
  robots: "index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1",
  alternates: {
    canonical: "/",
    languages: { hi: "/", en: "/", "x-default": "/" },
  },
  openGraph: {
    type: "website",
    title: TITLE,
    description: DESCRIPTION,
    url: `${SITE_URL}/`,
    siteName: SITE.brandName,
    locale: "hi_IN",
    alternateLocale: ["en_IN"],
    images: [
      {
        url: OG_IMAGE,
        width: 1254,
        height: 1254,
        alt: `${PRODUCT} - VigorKing Power Oil + Power Capsule by ${SITE.brandName}`,
        type: "image/jpeg",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: `VigorKing Power Oil + Power Capsule. 100% Ayurvedic. From ₹${inr(PRICE)}. COD Available Pan-India.`,
    images: [{ url: OG_IMAGE, alt: `${PRODUCT} by ${SITE.brandName}` }],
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
    "og:type": "product",
    "product:price:amount": String(PRICE),
    "product:price:currency": "INR",
    "product:availability": "in stock",
    "product:brand": SITE.brandName,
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
        <link rel="preload" as="image" href={PRODUCT_IMAGES.hero} fetchPriority="high" />
        {jsonLd.map((schema, i) => (
          <script
            key={i}
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
          />
        ))}
        {/* Meta Pixel Code */}
        <script id="meta-pixel" dangerouslySetInnerHTML={{ __html: META_PIXEL_SCRIPT }} />
      </head>
      <body>
        <noscript>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            height="1"
            width="1"
            style={{ display: "none" }}
            alt=""
            src={`https://www.facebook.com/tr?id=${META_PIXEL_ID}&ev=PageView&noscript=1`}
          />
        </noscript>
        {/* End Meta Pixel Code */}
        {children}
      </body>
    </html>
  );
}
