import { ImageResponse } from "next/og";
import {
  buildShareDescription,
  raceResult,
  RESPONSIBLE_GAMBLING_MESSAGE,
} from "../../race-result";

const FONT_FAMILY = "Noto Sans SC";
const RUNNER_COLORS = ["#34d399", "#38bdf8", "#fbbf24", "#fb7185"];

/**
 * 按需从 Google Fonts 取一份只含用到的字符的中文字体（体积很小）。
 * ImageResponse（satori）必须显式提供字体，否则中文无法渲染。
 */
async function loadFont(text: string) {
  const css = await fetch(
    `https://fonts.googleapis.com/css2?family=Noto+Sans+SC:wght@700&text=${encodeURIComponent(text)}`,
    {
      headers: { "User-Agent": "Mozilla/5.0 (Windows NT 6.1)" },
      next: { revalidate: 86400 },
    },
  ).then((response) => response.text());

  const fontUrl = css.match(/src: url\((.+?)\)/)?.[1];
  if (!fontUrl) throw new Error("font url not found");

  return fetch(fontUrl, { next: { revalidate: 86400 } }).then((response) =>
    response.arrayBuffer(),
  );
}

/**
 * 分享链接卡片的缩略图（og:image）。
 * 微信 / WhatsApp / iMessage 等平台抓取该图作为「标题 + 正文 + 图片」卡片的配图。
 */
export async function GET() {
  const { meeting, raceNumber, raceName, distance, going, top4 } = raceResult;
  const heading = `Race ${raceNumber} · Crossing Line`;
  const subtitle = "Top 4 simulated finish";
  const top4Text = `TOP 4  ${top4.map((horseNo) => `#${horseNo}`).join("   ")}`;
  const gamblingText = `18+ · 理性博彩，量力而行 · Play responsibly`;

  const fontText =
    meeting +
    raceName +
    distance +
    going +
    heading +
    subtitle +
    top4Text +
    gamblingText +
    buildShareDescription(raceResult) +
    RESPONSIBLE_GAMBLING_MESSAGE +
    "0123456789·#";

  try {
    const font = await loadFont(fontText);

    return new ImageResponse(
      (
        <div
          style={{
            width: "100%",
            height: "100%",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            padding: "56px",
            background:
              "linear-gradient(135deg, #04110d 0%, #06251b 55%, #0a3b2b 100%)",
            color: "#f8fafc",
            fontFamily: FONT_FAMILY,
            fontWeight: 700,
          }}
        >
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ fontSize: 44 }}>{meeting}</div>
            <div
              style={{
                marginTop: 12,
                fontSize: 20,
                fontWeight: 400,
                color: "#9ca3af",
              }}
            >
              {`${raceName} · ${distance} · ${going}`}
            </div>
            <div style={{ marginTop: 44, fontSize: 52 }}>{heading}</div>
            <div style={{ marginTop: 8, fontSize: 21, color: "#6ee7b7" }}>
              {subtitle}
            </div>
          </div>

          <div
            style={{
              display: "flex",
              justifyContent: "flex-end",
              gap: 22,
            }}
          >
            {top4.map((horseNo, index) => (
              <div
                key={horseNo}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  width: 116,
                  height: 116,
                  borderRadius: 58,
                  background: RUNNER_COLORS[index] ?? "#34d399",
                  color: "#04110d",
                  fontSize: 46,
                }}
              >
                {horseNo}
              </div>
            ))}
          </div>

          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ fontSize: 20, color: "#d1fae5" }}>{top4Text}</div>
            <div
              style={{
                marginTop: 8,
                fontSize: 14,
                fontWeight: 400,
                color: "#94a3b8",
              }}
            >
              {gamblingText}
            </div>
          </div>
        </div>
      ),
      {
        width: 1200,
        height: 630,
        fonts: [
          { name: FONT_FAMILY, data: font, weight: 700, style: "normal" },
        ],
        headers: {
          "Cache-Control": "public, max-age=3600, s-maxage=86400",
        },
      },
    );
  } catch (error) {
    console.error("og image failed", error);
    return new Response("OG image unavailable", { status: 500 });
  }
}
