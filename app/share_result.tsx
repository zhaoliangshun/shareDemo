"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import qrcode from "qrcode-generator";
import {
  NativeShareButton,
  NativeShareIcon,
  type NativeShareResult,
} from "./native_share_button";
import { buildShareText, buildShareTitle, raceResult } from "./race-result";

const IMAGE_WIDTH = 1200;
const IMAGE_HEIGHT = 630;
const FONT =
  "system-ui, -apple-system, 'Segoe UI', 'PingFang SC', 'Microsoft YaHei', sans-serif";
const RUNNER_COLORS = ["#34d399", "#38bdf8", "#fbbf24", "#fb7185"];

/** WA 埋点：接入真实 Web Analytics / GTM 时替换这里即可 */
function trackShare(event: string, params: Record<string, string | number>) {
  const target = window as unknown as { dataLayer?: unknown[] };
  target.dataLayer = target.dataLayer ?? [];
  target.dataLayer.push({ event, ...params });
  console.info("[share]", event, params);
}

/**
 * 在图片右下角绘制结果页二维码。
 *
 * 为什么必须烙进图片里：微信的分享通道只接收图片文件，会丢弃 text/url
 * （Web Share 规范允许平台在带 files 时忽略文字与链接）。
 * 把链接做成二维码后，即使只分享到一张图，用户长按识别仍能跳转结果页。
 */
function drawQrCode(ctx: CanvasRenderingContext2D, url: string) {
  const qr = qrcode(0, "M"); // 0 = 按内容自动选版本；M 级纠错可容忍轻微压缩损伤
  qr.addData(url);
  qr.make();

  const size = 160; // 二维码边长（px）
  const modules = qr.getModuleCount();
  const cell = size / modules;
  const qrLeft = 992;
  const qrTop = 440;

  // 白色底板：深色背景下必须衬白，微信长按识别才稳定
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(qrLeft - 8, qrTop - 8, size + 16, size + 16);

  // 逐格绘制黑色模块（按整数像素取整，避免模块边缘发虚）
  ctx.fillStyle = "#04110d";
  for (let row = 0; row < modules; row++) {
    for (let col = 0; col < modules; col++) {
      if (!qr.isDark(row, col)) continue;
      ctx.fillRect(
        qrLeft + Math.round(col * cell),
        qrTop + Math.round(row * cell),
        Math.ceil(cell),
        Math.ceil(cell),
      );
    }
  }

  // 二维码左侧提示文案（18px：聊天缩略图下仍保持可读）
  ctx.fillStyle = "#d1fae5";
  ctx.font = `600 18px ${FONT}`;
  ctx.textAlign = "right";
  ctx.fillText("扫码查看完整模拟结果", qrLeft - 28, qrTop + size / 2 + 6);
  ctx.textAlign = "left";
}

/** 在离屏 canvas 上绘制定制的 crossing line 分享图 */
function drawCrossingLine(ctx: CanvasRenderingContext2D, url: string) {
  const { meeting, raceNumber, raceName, distance, going, top4 } = raceResult;

  const gradient = ctx.createLinearGradient(0, 0, IMAGE_WIDTH, IMAGE_HEIGHT);
  gradient.addColorStop(0, "#04110d");
  gradient.addColorStop(1, "#0a3b2b");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, IMAGE_WIDTH, IMAGE_HEIGHT);

  // 赛事信息
  ctx.fillStyle = "#f8fafc";
  ctx.font = `700 44px ${FONT}`;
  ctx.fillText(meeting, 56, 118);

  ctx.fillStyle = "#9ca3af";
  ctx.font = `400 20px ${FONT}`;
  ctx.fillText(`${raceName} · ${distance} · ${going}`, 56, 156);

  ctx.fillStyle = "#f8fafc";
  ctx.font = `800 54px ${FONT}`;
  ctx.fillText(`Race ${raceNumber} · Crossing Line`, 56, 246);

  // 前四名马号（冲线位置）
  const positions = [
    { x: 860, y: 380 },
    { x: 748, y: 430 },
    { x: 636, y: 380 },
    { x: 524, y: 430 },
  ];

  top4.slice(0, 4).forEach((horseNo, index) => {
    const position = positions[index];
    if (!position) return;

    ctx.beginPath();
    ctx.arc(position.x, position.y, 56, 0, Math.PI * 2);
    ctx.fillStyle = RUNNER_COLORS[index] ?? "#34d399";
    ctx.fill();

    ctx.fillStyle = "#04110d";
    ctx.font = `800 ${horseNo >= 10 ? 34 : 40}px ${FONT}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(String(horseNo), position.x, position.y + 2);
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
  });

  // 底部：前四名 + 责任博彩提示
  ctx.fillStyle = "#d1fae5";
  ctx.font = `700 20px ${FONT}`;
  ctx.fillText(
    `TOP 4  ${top4.map((horseNo) => `#${horseNo}`).join("   ")}`,
    56,
    556,
  );

  ctx.fillStyle = "#94a3b8";
  ctx.font = `400 14px ${FONT}`;
  ctx.fillText("18+ · 理性博彩，量力而行 · Play responsibly", 56, 588);

  // 结果页二维码（微信只拿得到图片时的回跳入口）
  drawQrCode(ctx, url);
}

const subscribe = () => () => {};
const getHref = () => window.location.href;
const getServerHref = () => "";

export default function ShareResult() {
  // 链接里要带当前结果页地址，只能在浏览器端取
  const url = useSyncExternalStore(subscribe, getHref, getServerHref);
  const [imageFile, setImageFile] = useState<File | null>(null);

  useEffect(() => {
    // 链接没就绪前不生成图片（二维码内容依赖当前页面地址）
    if (!url) return;

    const canvas = document.createElement("canvas");
    canvas.width = IMAGE_WIDTH;
    canvas.height = IMAGE_HEIGHT;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    drawCrossingLine(ctx, url);

    // 提前转成 File：点击分享时不能再 await，否则会丢失用户手势。
    // 用 PNG 而不是 JPEG：二维码模块边缘无损，长按识别更稳。
    canvas.toBlob((blob) => {
      if (!blob) return;
      setImageFile(
        new File([blob], `crossing-line-race-${raceResult.raceNumber}.png`, {
          type: "image/png",
        }),
      );
    }, "image/png");
  }, [url]);

  function handleShareResult(result: NativeShareResult) {
    // 原生分享面板无法得知用户最终选了哪个渠道，这里只能记录结果
    trackShare("share_result", {
      channel: "native",
      result,
      race: raceResult.raceNumber,
    });
  }

  return (
    <NativeShareButton
      title={buildShareTitle(raceResult)}
      text={url ? buildShareText(raceResult, url) : undefined}
      url={url || undefined}
      files={imageFile ? [imageFile] : undefined}
      onClick={() =>
        trackShare("share_click", { race: raceResult.raceNumber })
      }
      onShare={handleShareResult}
      style={{
        width: "fit-content",
        padding: "10px 18px",
        borderRadius: 999,
        background: "#111",
        color: "#fff",
        fontSize: 14,
        fontWeight: 500,
      }}
    >
      <NativeShareIcon size={18} />
      分享模拟结果
    </NativeShareButton>
  );
}
