import type { NextConfig } from "next";
import { assertEmulatorEnvironment } from "./src/lib/firebase/emulator";

if (process.env.NEXT_PUBLIC_FIREBASE_EMULATOR === "1") assertEmulatorEnvironment(process.env);

const nextConfig: NextConfig = {
  outputFileTracingRoot: process.cwd(),
  poweredByHeader: false,
  logging: false,
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "Content-Security-Policy", value: "frame-ancestors 'none'; object-src 'none'; base-uri 'self'; form-action 'self'" },
          { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Content-Type-Options", value: "nosniff" },
        ],
      },
      ...["/student/:path*", "/employer/:path*", "/admin/:path*", "/onboarding", "/api/:path*"].map((source) => ({
        source, headers: [{ key: "Cache-Control", value: "private, no-store" }],
      })),
    ];
  },
};

export default nextConfig;
