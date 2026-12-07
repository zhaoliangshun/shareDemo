import { ImageResponse } from "next/og";
import {
  buildShareDescription,
  raceResult,
  RESPONSIBLE_GAMBLING_MESSAGE,
} from "./race-result";

/**
 * OG 分享卡片缩略图（文件约定：Next 自动注入 og:image / twitter:image meta）。
 * 对应需求里的「Crossing line image (customized)」。
 */

export const alt = `${raceResult.meeting} Race ${raceResult.raceNumber} 模拟结果`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const FONT_FAMILY = "Noto Sans SC";
const RUNNER_COLORS = ["#34d399", "#38bdf8", "#fbbf24", "#fb7185"];

/**
 * 按需从 Google Fonts 拉一份只含用到的字符的中文字体子集（体积很小）。
 * ImageResponse（satori）必须显式提供字体数据，否则中文渲染为空白。
 */
async function loadFonts(text: string) {
  const css = await fetch(
    `https://fonts.googleapis.com/css2?family=Noto+Sans+SC:wght@400;700&text=${encodeURIComponent(text)}`,
    {
      headers: { "User-Agent": "Mozilla/5.0 (Windows NT 6.1)" },
      next: { revalidate: 86400 },
    },
  ).then((response) => response.text());

  // 解析每个 @font-face 块的字重与字体地址（css2 按请求顺序返回 400 / 700 两份）
  const faces = [...css.matchAll(/@font-face\s*\{[^}]*\}/g)]
    .map((match) => match[0])
    .map((block) => ({
      weight: block.match(/font-weight:\s*(\d+)/)?.[1],
      url: block.match(/src:\s*url\((.+?)\)/)?.[1],
    }))
    .filter((face): face is { weight: string; url: string } =>
      Boolean(face.weight && face.url),
    );

  const byWeight = (weight: string) =>
    faces.find((face) => face.weight === weight)?.url;

  const [regularUrl, boldUrl] = [byWeight("400"), byWeight("700")];
  if (!regularUrl || !boldUrl) throw new Error("font urls not found");

  const [regular, bold] = await Promise.all([
    fetch(regularUrl, { next: { revalidate: 86400 } }).then((r) => r.arrayBuffer()),
    fetch(boldUrl, { next: { revalidate: 86400 } }).then((r) => r.arrayBuffer()),
  ]);

  return { regular, bold };
}

export default async function OpengraphImage() {
  const { meeting, raceNumber, raceName, distance, going, top4 } = raceResult;
  const heading = `Race ${raceNumber} · Crossing Line`;
  const subtitle = "Top 4 simulated finish";
  const top4Text = `TOP 4  ${top4.map((horseNo) => `#${horseNo}`).join("   ")}`;
  const gamblingText = "18+ · 理性博彩，量力而行 · Play responsibly";

  // 把图上出现的所有文字拼起来做字体子集（含全角符号与数字）
  const fontText = [
    meeting,
    raceName,
    distance,
    going,
    heading,
    subtitle,
    top4Text,
    gamblingText,
    buildShareDescription(raceResult),
    RESPONSIBLE_GAMBLING_MESSAGE,
    "0123456789·#",
  ].join("");

  try {
    const { regular, bold } = await loadFonts(fontText);

    return new ImageResponse(
      (
        <div
          style={{
            width: "100%",
            height: "100%",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            padding: 56,
            background:
              "linear-gradient(135deg, #04110d 0%, #06251b 55%, #0a3b2b 100%)",
            color: "#f8fafc",
            fontFamily: FONT_FAMILY,
            fontWeight: 700,
          }}
        >
          {/* 赛事信息 */}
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

          {/* 前四名马号（冲线位置） */}
          <div style={{ display: "flex", justifyContent: "flex-end", gap: 22 }}>
            {top4.slice(0, 4).map((horseNo, index) => (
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

          {/* 底部：前四名 + 责任博彩提示 */}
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
        ...size,
        fonts: [
          { name: FONT_FAMILY, data: regular, weight: 400, style: "normal" },
          { name: FONT_FAMILY, data: bold, weight: 700, style: "normal" },
        ],
      },
    );
  } catch (error) {
    // 字体拉取失败时不要让整页渲染挂掉，仅记录
    console.error("og image failed", error);
    return new Response("OG image unavailable", { status: 500 });
  }
}
