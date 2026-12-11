/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // Load the SQL Server driver from node_modules at runtime instead of bundling it.
  serverExternalPackages: ["mssql", "tedious"],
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
