import { readFile } from "node:fs/promises";
import { join } from "node:path";

import { ImageResponse } from "next/og";

import { profile } from "@/data/profile";
import { site } from "@/data/site";

export const OG_SIZE = { width: 1200, height: 630 } as const;
export const OG_CONTENT_TYPE = "image/png";

const COLORS = {
  background: "#09090b",
  foreground: "#fafafa",
  muted: "#a1a1aa",
  subtle: "#71717a",
  border: "rgba(255,255,255,0.12)",
  accent: "#7cb4ff",
} as const;

interface OgStat {
  value: string;
  label: string;
}

interface OgImageOptions {
  eyebrow: string;
  title: string;
  /** Short labels shown as pills along the bottom (e.g. technologies). */
  tags?: readonly string[];
  /** Headline figures shown along the bottom instead of tags. */
  stats?: readonly OgStat[];
}

// Geist (SIL Open Font License 1.1), committed in assets/fonts so image
// generation needs no network access. Loaded once per server process.
const FONT_DIR = join(process.cwd(), "assets/fonts");
let fontsPromise: Promise<
  NonNullable<ConstructorParameters<typeof ImageResponse>[1]>["fonts"]
>;

function loadFonts() {
  fontsPromise ??= Promise.all([
    readFile(join(FONT_DIR, "Geist-Regular.ttf")),
    readFile(join(FONT_DIR, "Geist-SemiBold.ttf")),
    readFile(join(FONT_DIR, "GeistMono-Regular.ttf")),
  ]).then(([regular, semibold, mono]) => [
    { name: "Geist", data: regular, weight: 400, style: "normal" },
    { name: "Geist", data: semibold, weight: 600, style: "normal" },
    { name: "Geist Mono", data: mono, weight: 400, style: "normal" },
  ]);
  return fontsPromise;
}

/** Host shown on the card, e.g. "haiderdevops.vercel.app". */
function displayHost(): string {
  return new URL(site.url).host;
}

/**
 * Shared Open Graph image renderer. Large type and few elements so the card
 * stays legible when platforms (WhatsApp, Slack, LinkedIn, X) scale it down.
 */
export async function renderOgImage({ eyebrow, title, tags, stats }: OgImageOptions) {
  const fonts = await loadFonts();
  const titleSize = title.length > 44 ? 64 : 76;

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: "64px 72px",
        fontFamily: "Geist",
        color: COLORS.foreground,
        backgroundColor: COLORS.background,
        backgroundImage: [
          "radial-gradient(circle at 92% 0%, rgba(59,130,246,0.28), transparent 45%)",
          "radial-gradient(circle at 0% 100%, rgba(59,130,246,0.10), transparent 40%)",
          "linear-gradient(to right, rgba(255,255,255,0.045) 1px, transparent 1px)",
          "linear-gradient(to bottom, rgba(255,255,255,0.045) 1px, transparent 1px)",
        ].join(", "),
        backgroundSize: "100% 100%, 100% 100%, 48px 48px, 48px 48px",
      }}
    >
      {/* Identity row */}
      <div
        style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <div
            style={{
              width: 52,
              height: 52,
              borderRadius: 13,
              backgroundColor: COLORS.foreground,
              color: COLORS.background,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 30,
              fontWeight: 600,
            }}
          >
            H
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ display: "flex", fontSize: 28, fontWeight: 600 }}>
              {profile.name}
            </div>
            <div style={{ display: "flex", fontSize: 20, color: COLORS.muted }}>
              {profile.title}
            </div>
          </div>
        </div>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
            fontFamily: "Geist Mono",
            fontSize: 20,
            color: COLORS.muted,
            padding: "10px 18px",
            borderRadius: 999,
            border: `1px solid ${COLORS.border}`,
            backgroundColor: "rgba(255,255,255,0.03)",
          }}
        >
          <div
            style={{
              width: 8,
              height: 8,
              borderRadius: 999,
              backgroundColor: COLORS.accent,
            }}
          />
          {displayHost()}
        </div>
      </div>

      {/* Headline */}
      <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
        <div
          style={{
            display: "flex",
            fontFamily: "Geist Mono",
            fontSize: 22,
            letterSpacing: 2,
            textTransform: "uppercase",
            color: COLORS.accent,
          }}
        >
          {eyebrow}
        </div>
        <div
          style={{
            display: "flex",
            fontSize: titleSize,
            fontWeight: 600,
            lineHeight: 1.04,
            letterSpacing: -2.5,
            maxWidth: 1020,
          }}
        >
          {title}
        </div>
      </div>

      {/* Footer: figures or tags */}
      {stats && stats.length > 0 ? (
        <div
          style={{
            display: "flex",
            borderTop: `1px solid ${COLORS.border}`,
            paddingTop: 26,
          }}
        >
          {stats.map((stat) => (
            <div
              key={stat.label}
              style={{ display: "flex", flexDirection: "column", flex: 1, gap: 2 }}
            >
              <div
                style={{
                  display: "flex",
                  fontSize: 40,
                  fontWeight: 600,
                  letterSpacing: -1,
                }}
              >
                {stat.value}
              </div>
              <div style={{ display: "flex", fontSize: 20, color: COLORS.muted }}>
                {stat.label}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
          {(tags ?? []).map((tag) => (
            <div
              key={tag}
              style={{
                display: "flex",
                fontSize: 22,
                color: COLORS.foreground,
                padding: "10px 20px",
                borderRadius: 999,
                border: `1px solid ${COLORS.border}`,
                backgroundColor: "rgba(255,255,255,0.04)",
              }}
            >
              {tag}
            </div>
          ))}
        </div>
      )}
    </div>,
    { ...OG_SIZE, fonts },
  );
}
