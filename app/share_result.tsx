"use client";

import { useSyncExternalStore } from "react";
import {
  NativeShareButton,
  NativeShareIcon,
  type NativeShareResult,
} from "./native_share_button";
import { raceResult } from "./race-result";

/** WA 埋点：接入真实 Web Analytics / GTM 时替换这里即可 */
function trackShare(event: string, params: Record<string, string | number>) {
  const target = window as unknown as { dataLayer?: unknown[] };
  target.dataLayer = target.dataLayer ?? [];
  target.dataLayer.push({ event, ...params });
  console.info("[share]", event, params);
}

const subscribe = () => () => {};
const getHref = () => window.location.href;
const getServerHref = () => "";

export default function ShareResult() {
  // OG 卡片式分享：只分享链接本身，卡片的标题 / 描述 / 缩略图全部由
  // 页面的 og: meta 提供，接收方（微信 / WhatsApp / iMessage 等）抓取
  // 链接后渲染成可点击的卡片。
  // 不带 text / files：macOS 微信扩展不支持纯文本项，混合内容会被整单拒收。
  const url = useSyncExternalStore(subscribe, getHref, getServerHref);

  function handleShareResult(result: NativeShareResult) {
    // 原生分享面板无法得知用户最终选了哪个渠道，只能记录结果
    trackShare("share_result", {
      channel: "native",
      result,
      race: raceResult.raceNumber,
    });
  }

  return (
    <NativeShareButton
      url={url || undefined}
      onClick={() => trackShare("share_click", { race: raceResult.raceNumber })}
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
