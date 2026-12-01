/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  async rewrites() {
    // Agency / ad-source landing URLs render the home page; the slug is
    // read client-side from the URL for order attribution.
    return [
      { source: "/s/:slug", destination: "/" },
      { source: "/source-:slug", destination: "/" },
    ];
  },
};

export default nextConfig;
