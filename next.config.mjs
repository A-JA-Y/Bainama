/** @type {import('next').NextConfig} */
const nextConfig = {
  poweredByHeader: false,
  images: {
    // Only optimise our own images: committed project photos, place photos and admin uploads.
    localPatterns: [
      { pathname: "/projects/**", search: "" },
      { pathname: "/images/**", search: "" },
      { pathname: "/media/**", search: "" },
    ],
    qualities: [60, 75],
    minimumCacheTTL: 2678400,
  },
  async redirects() {
    return [{ source: "/property/:slug", destination: "/projects/:slug", permanent: true }];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(self), geolocation=()" },
        ],
      },
      {
        source: "/admin/:path*",
        headers: [
          { key: "X-Robots-Tag", value: "noindex, nofollow" },
          { key: "Cache-Control", value: "no-store" },
        ],
      },
    ];
  },
};

export default nextConfig;
