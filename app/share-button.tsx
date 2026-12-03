"use client";

import { useRef } from "react";

export default function ShareButton() {
  const sharingRef = useRef(false);

  async function handleShare() {
    if (typeof navigator.share !== "function") {
      await copyLink("当前浏览器不支持系统分享");
      return;
    }

    // 分享面板已打开时忽略重复点击
    if (sharingRef.current) return;
    sharingRef.current = true;

    try {
      // 只分享链接：标题、正文、缩略图由页面的 og 元数据 + /api/og 提供，
      // 微信等平台会把链接渲染成「标题 + 正文 + 图片」的可点击卡片。
      await navigator.share({ url: window.location.href });
    } catch (error) {
      const cancelled =
        error instanceof DOMException && error.name === "AbortError";
      if (!cancelled) await copyLink("分享未完成");
    } finally {
      sharingRef.current = false;
    }
  }

  /** 分享不可用或失败时的兜底：复制结果链接 */
  async function copyLink(reason: string) {
    const url = window.location.href;
    try {
      await navigator.clipboard.writeText(url);
      window.alert(`${reason}，链接已复制`);
    } catch {
      window.alert(`${reason}，请手动复制链接：\n${url}`);
    }
  }

  return (
    <button type="button" onClick={handleShare}>
      分享
    </button>
  );
}
