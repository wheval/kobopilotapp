import { ImageResponse } from "next/og";

import { SITE_NAME, SITE_TAGLINE } from "@/lib/site";

export const alt = `${SITE_NAME}: ${SITE_TAGLINE}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const INK = "#0c231a";
const GREEN = "#004a3d";
const GREEN_BRIGHT = "#006652";
const LIME = "#e6ff55";
const GO = "#58cc02";
const PAPER = "#fefdfc";
const CANVAS = "#f4ede4";

const SUBTITLE = "bite-sized lessons, real ngx tickers, zero real money.";

/**
 * Fetch Nunito (subset to the characters drawn) so the card matches the site and the
 * ₦ glyph renders. Returns null if Google Fonts can't be reached.
 */
async function loadNunito(weight: number, text: string): Promise<ArrayBuffer | null> {
  try {
    const css = await (
      await fetch(
        `https://fonts.googleapis.com/css2?family=Nunito:wght@${weight}&text=${encodeURIComponent(text)}`
      )
    ).text();
    const url = css.match(/src: url\((.+?)\) format\('(opentype|truetype)'\)/)?.[1];
    if (!url) return null;
    const res = await fetch(url);
    return res.ok ? await res.arrayBuffer() : null;
  } catch {
    return null;
  }
}

/** Social preview card: the Kobo mascot in a tilted phone beside the headline. */
export default async function Image() {
  const text = `${SITE_NAME}${SITE_TAGLINE}.${SUBTITLE}play cash₦1,000,000`;
  const [bold, regular] = await Promise.all([loadNunito(800, text), loadNunito(600, text)]);
  const fonts = [
    ...(bold ? [{ name: "Nunito", data: bold, weight: 800 as const, style: "normal" as const }] : []),
    ...(regular ? [{ name: "Nunito", data: regular, weight: 600 as const, style: "normal" as const }] : []),
  ];
  // without the font the renderer has no ₦ glyph
  const cash = bold ? "₦1,000,000" : "NGN 1,000,000";

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          fontFamily: "Nunito",
          background: CANVAS,
          padding: "0 80px",
          gap: 72,
        }}
      >
        {/* phone */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            width: 300,
            height: 460,
            borderRadius: 48,
            border: `10px solid ${GO}`,
            boxShadow: `16px 16px 0 #46a302`,
            background: PAPER,
            transform: "rotate(-8deg)",
          }}
        >
          {/* kobo head */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: 170,
              height: 150,
              borderRadius: 56,
              background: GREEN,
            }}
          >
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                width: 144,
                height: 124,
                borderRadius: 46,
                background: GREEN_BRIGHT,
                gap: 14,
              }}
            >
              <div style={{ display: "flex", gap: 30 }}>
                {[0, 1].map((i) => (
                  <div
                    key={i}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      width: 38,
                      height: 38,
                      borderRadius: 999,
                      background: PAPER,
                    }}
                  >
                    <div style={{ width: 18, height: 18, borderRadius: 999, background: INK }} />
                  </div>
                ))}
              </div>
              <div
                style={{
                  width: 60,
                  height: 22,
                  borderBottom: `7px solid ${PAPER}`,
                  borderRadius: "0 0 40px 40px",
                }}
              />
            </div>
          </div>
          <div style={{ marginTop: 28, fontSize: 22, fontWeight: 600, color: "#6b7f78" }}>
            play cash
          </div>
          <div style={{ fontSize: 44, fontWeight: 800, color: INK }}>{cash}</div>
        </div>

        {/* copy */}
        <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
          <div
            style={{
              display: "flex",
              alignSelf: "flex-start",
              background: LIME,
              color: INK,
              fontSize: 26,
              fontWeight: 800,
              padding: "8px 20px",
              borderRadius: 999,
            }}
          >
            {SITE_NAME.toLowerCase()}
          </div>
          <div
            style={{
              marginTop: 28,
              fontSize: 76,
              fontWeight: 800,
              lineHeight: 1.02,
              letterSpacing: "-0.03em",
              color: INK,
            }}
          >
            {`${SITE_TAGLINE}.`}
          </div>
          <div style={{ marginTop: 24, fontSize: 30, fontWeight: 600, color: "#4d625b" }}>
            {SUBTITLE}
          </div>
        </div>
      </div>
    ),
    { ...size, fonts }
  );
}
