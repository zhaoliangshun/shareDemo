"use client";

import { useRef } from "react";

export default function ShareButton() {
  const sharingRef = useRef(false);

  async function handleShare() {
    // 不支持 Web Share 时降级为复制链接
    if (typeof navigator.share !== "function") {
      await navigator.clipboard.writeText(window.location.href);
      window.alert("当前浏览器不支持系统分享，已复制链接");
      return;
    }

    // 分享面板已打开时忽略重复点击
    if (sharingRef.current) return;
    sharingRef.current = true;

    try {
      // 只分享标题与链接：macOS 微信分享扩展不支持纯文本，
      // 带 text 会导致分享面板关闭后微信没有反应。
      await navigator.share({
        title: document.title,
        url: window.location.href,
      });
    } catch (error) {
      const cancelled =
        error instanceof DOMException && error.name === "AbortError";
      if (!cancelled) window.alert("分享失败，请稍后重试");
    } finally {
      sharingRef.current = false;
    }
  }

  return (
    <button type="button" onClick={handleShare}>
      分享
    </button>
  );
}
