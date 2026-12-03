"use client";

import { useEffect, useRef } from "react";

export type ShareResultData = {
  meeting: string;
  raceNumber: number;
  raceName: string;
  distance: string;
  going: string;
  /** 模拟结果前四名的马号，按名次排列 */
  top4: number[];
};

/** 通用责任博彩提示（最终文案待 EA 确认） */
const RESPONSIBLE_GAMBLING_MESSAGE =
  "博彩有风险，请理性参与；未满 18 岁人士不得参与。Gambling can be addictive. Play responsibly. 18+";

const IMAGE_WIDTH = 1200;
const IMAGE_HEIGHT = 630;
const RUNNER_COLORS = ["#34d399", "#38bdf8", "#fbbf24", "#fb7185"];
const FONT =
  "system-ui, -apple-system, 'Segoe UI', 'PingFang SC', 'Microsoft YaHei', sans-serif";

/** 组装分享文案：赛事信息 + 前四名马号 + 结果链接 + 责任博彩提示。 */
function buildShareText(result: ShareResultData, url: string) {
  const top4 = result.top4.map((horseNo) => `#${horseNo}`).join(" → ");

  return [
    `${result.meeting} · Race ${result.raceNumber}`,
    `${result.raceName} · ${result.distance} · ${result.going}`,
    `模拟前四名：${top4}`,
    `查看完整模拟结果：${url}`,
    RESPONSIBLE_GAMBLING_MESSAGE,
  ].join("\n");
}

/** 在离屏 canvas 上绘制定制的 crossing line 分享图。 */
function drawCrossingLine(
  ctx: CanvasRenderingContext2D,
  result: ShareResultData,
) {
  const background = ctx.createLinearGradient(0, 0, IMAGE_WIDTH, IMAGE_HEIGHT);
  background.addColorStop(0, "#04110d");
  background.addColorStop(0.55, "#06251b");
  background.addColorStop(1, "#0a3b2b");
  ctx.fillStyle = background;
  ctx.fillRect(0, 0, IMAGE_WIDTH, IMAGE_HEIGHT);

  // 跑道线
  ctx.strokeStyle = "rgba(255, 255, 255, 0.07)";
  ctx.lineWidth = 2;
  [330, 400, 470, 540].forEach((y) => {
    ctx.beginPath();
    ctx.moveTo(48, y);
    ctx.lineTo(1152, y);
    ctx.stroke();
  });

  // 赛事信息
  ctx.fillStyle = "#f8fafc";
  ctx.font = `800 44px ${FONT}`;
  ctx.fillText(result.meeting, 56, 150);

  ctx.fillStyle = "#9ca3af";
  ctx.font = `500 20px ${FONT}`;
  ctx.fillText(
    `${result.raceName} · ${result.distance} · ${result.going}`,
    56,
    188,
  );

  ctx.fillStyle = "#f8fafc";
  ctx.font = `900 52px ${FONT}`;
  ctx.fillText(`Race ${result.raceNumber} · Crossing Line`, 56, 268);

  ctx.fillStyle = "#6ee7b7";
  ctx.font = `600 21px ${FONT}`;
  ctx.fillText("Top 4 simulated finish", 58, 302);

  // 前四名马号冲线
  const runners = [
    { x: 826, y: 398 },
    { x: 722, y: 452 },
    { x: 620, y: 404 },
    { x: 518, y: 458 },
  ];

  result.top4.slice(0, 4).forEach((horseNo, index) => {
    const position = runners[index];
    if (!position) return;

    const color = RUNNER_COLORS[index] ?? "#34d399";

    // 外圈光晕
    ctx.beginPath();
    ctx.arc(position.x, position.y, 58, 0, Math.PI * 2);
    ctx.fillStyle = `${color}22`;
    ctx.fill();

    // 号码圆盘
    ctx.beginPath();
    ctx.arc(position.x, position.y, 44, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();

    ctx.fillStyle = "#04110d";
    ctx.font = `900 ${horseNo >= 10 ? 34 : 40}px ${FONT}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(String(horseNo), position.x, position.y + 2);
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
  });

  // 底部：前四名马号 + 责任博彩提示
  ctx.fillStyle = "#d1fae5";
  ctx.font = `700 20px ${FONT}`;
  ctx.fillText(
    `TOP 4  ${result.top4.map((horseNo) => `#${horseNo}`).join("   ")}`,
    56,
    582,
  );

  ctx.fillStyle = "#94a3b8";
  ctx.font = `500 14px ${FONT}`;
  ctx.fillText("18+ · 理性博彩，量力而行 · Play responsibly", 56, 612);
}

export default function ShareButton({ result }: { result: ShareResultData }) {
  const imageRef = useRef<File | null>(null);
  const sharingRef = useRef(false);

  useEffect(() => {
    const canvas = document.createElement("canvas");
    canvas.width = IMAGE_WIDTH;
    canvas.height = IMAGE_HEIGHT;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    drawCrossingLine(ctx, result);
    imageRef.current = null;

    // 提前把分享图转成 File：点击分享时不能再 await，否则丢失用户手势，
    // Safari / iOS 就无法把图片一起分享出去。
    canvas.toBlob(
      (blob) => {
        if (!blob) return;
        imageRef.current = new File(
          [blob],
          `crossing-line-race-${result.raceNumber}.jpg`,
          { type: "image/jpeg" },
        );
      },
      "image/jpeg",
      0.92,
    );
  }, [result]);

  async function handleShare() {
    const url = window.location.href;
    const text = buildShareText(result, url);

    if (typeof navigator.share !== "function") {
      await copyText("当前浏览器不支持系统分享", text);
      return;
    }

    // 分享面板已打开时忽略重复点击
    if (sharingRef.current) return;
    sharingRef.current = true;

    const data: ShareData = {
      title: `${result.meeting} · Race ${result.raceNumber} 模拟结果`,
      text,
      url,
    };

    // 支持文件分享时把定制图片一起带上
    const image = imageRef.current;
    if (image && navigator.canShare?.({ files: [image] })) {
      data.files = [image];
    }

    try {
      await navigator.share(data);
    } catch (error) {
      const cancelled =
        error instanceof DOMException && error.name === "AbortError";
      if (!cancelled) await copyText("分享未完成", text);
    } finally {
      sharingRef.current = false;
    }
  }

  /** 分享不可用或失败时的兜底：复制完整分享文案。 */
  async function copyText(reason: string, text: string) {
    try {
      await navigator.clipboard.writeText(text);
      window.alert(`${reason}，分享文案已复制`);
    } catch {
      window.alert(`${reason}，请手动复制：\n${text}`);
    }
  }

  return (
    <button type="button" onClick={handleShare}>
      分享
    </button>
  );
}
