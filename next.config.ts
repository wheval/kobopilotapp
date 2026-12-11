import type { NextConfig } from "next";

const accountsEnabled = Boolean(process.env.DATABASE_URL && process.env.BETTER_AUTH_SECRET);
const googleEnabled = Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);

const nextConfig: NextConfig = {
  // Build-time flags so the client only shows sign-in when the server can handle it.
  env: {
    NEXT_PUBLIC_ACCOUNTS_ENABLED: accountsEnabled ? "1" : "",
    NEXT_PUBLIC_GOOGLE_AUTH_ENABLED: accountsEnabled && googleEnabled ? "1" : "",
  },
};

export default nextConfig;
