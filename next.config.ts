import type { NextConfig } from "next";

const backendUrl = process.env.BACKEND_API_URL ?? "http://localhost:8010";

const nextConfig: NextConfig = {
  /*
   * Proxies the API through this app's own origin so Sanctum's session and
   * XSRF cookies are first-party instead of cross-site — browsers block or
   * restrict third-party cookies, which broke stateful cookie auth when the
   * SPA and API lived on unrelated domains.
   */
  async rewrites() {
    return [
      { source: "/api/:path*", destination: `${backendUrl}/api/:path*` },
      { source: "/sanctum/:path*", destination: `${backendUrl}/sanctum/:path*` },
    ];
  },
};

export default nextConfig;
