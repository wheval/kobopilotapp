export const SITE_NAME = "Kobopilot";

export const SITE_TAGLINE = "learn the ngx market by playing it";

export const SITE_DESCRIPTION =
  "Learn the Nigerian stock market (NGX) with bite-sized lessons, quick quizzes and ₦1,000,000 of play money. Free, with no real money at risk.";

/** Canonical origin: NEXT_PUBLIC_SITE_URL, else Vercel's production domain, else local. */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "http://localhost:3000")
).replace(/\/$/, "");

/** Public contact address for legal pages; set NEXT_PUBLIC_CONTACT_EMAIL. */
export const CONTACT_EMAIL = process.env.NEXT_PUBLIC_CONTACT_EMAIL || null;

/** Date the current Terms, Privacy Policy and Disclaimer took effect. */
export const LEGAL_EFFECTIVE_DATE = "10 December 2026";
