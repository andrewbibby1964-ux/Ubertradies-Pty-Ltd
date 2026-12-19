import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ["@electric-sql/pglite", "pg", "bcryptjs"],
  outputFileTracingIncludes: {
    "/*": ["./migrations/*.sql"],
  },
};

export default nextConfig;
