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
      // 只传 url：Safari 会把 title / text 作为纯文本项交给分享扩展，
      // 而 macOS 微信分享扩展不支持纯文本项，会导致面板关闭后微信无反应。
      await navigator.share({ url: window.location.href });
    } catch (error) {
      const cancelled =
        error instanceof DOMException && error.name === "AbortError";
      if (!cancelled) await copyLink("分享未完成");
    } finally {
      sharingRef.current = false;
    }
  }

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
