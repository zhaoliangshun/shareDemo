"use client";

import {
  forwardRef,
  useSyncExternalStore,
  type ButtonHTMLAttributes,
  type ReactNode,
  type SVGProps,
} from "react";

/**
 * 原生分享（navigator.share）的极简封装，不依赖任何第三方包。
 * 支持同时分享「图片文件 + 文案 + 链接」。
 */

export type NativeShareData = Pick<ShareData, "files" | "text" | "title" | "url">;
export type NativeShareResult = "shared" | "cancelled" | "failed";

/** 去掉空字段：部分浏览器（iOS Safari）会因空值直接拒绝分享 */
function normalize(data: NativeShareData): ShareData {
  return {
    ...(data.title ? { title: data.title } : {}),
    ...(data.text ? { text: data.text } : {}),
    ...(data.url ? { url: data.url } : {}),
    ...(data.files?.length ? { files: data.files } : {}),
  };
}

/** 当前环境是否支持原生分享；带 files 时还要额外支持分享文件 */
export function canNativeShare(data: NativeShareData = {}) {
  if (typeof navigator === "undefined" || typeof navigator.share !== "function") {
    return false;
  }
  if (!data.title && !data.text && !data.url && !data.files?.length) {
    return false;
  }

  const shareData = normalize(data);

  if (shareData.files?.length) {
    return (
      typeof navigator.canShare === "function" && navigator.canShare(shareData)
    );
  }

  if (typeof navigator.canShare === "function") {
    try {
      return navigator.canShare(shareData);
    } catch {
      return true;
    }
  }

  return true;
}

/** 唤起系统分享面板，返回结果便于埋点 */
export async function shareNative(
  data: NativeShareData,
): Promise<NativeShareResult> {
  if (!canNativeShare(data)) return "failed";

  try {
    await navigator.share(normalize(data));
    return "shared";
  } catch (error) {
    // 用户点「取消」不算失败
    if (error instanceof DOMException && error.name === "AbortError") {
      return "cancelled";
    }
    return "failed";
  }
}

/** 默认图标：方框 + 向上箭头 */
export function NativeShareIcon({
  size = 24,
  ...props
}: Omit<SVGProps<SVGSVGElement>, "width" | "height"> & { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      {...props}
    >
      <path d="M12 2.5 16.6 7.1 15.2 8.5 13 6.3V15h-2V6.3L8.8 8.5 7.4 7.1 12 2.5Z" />
      <path d="M5 11h4v2H7v7h10v-7h-2v-2h4v11H5V11Z" />
    </svg>
  );
}

type NativeShareButtonProps = Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  "onClick" | "title"
> &
  NativeShareData & {
    children: ReactNode;
    /** 点击按钮、分享面板打开前触发，用于埋点 */
    onClick?: () => void;
    /** 分享结束回调：成功 / 取消 / 失败 */
    onShare?: (result: NativeShareResult) => void;
  };

const subscribe = () => () => {};

export const NativeShareButton = forwardRef<
  HTMLButtonElement,
  NativeShareButtonProps
>(function NativeShareButton(
  {
    children,
    className,
    disabled,
    files,
    onClick,
    onShare,
    style,
    text,
    title,
    url,
    ...rest
  },
  ref,
) {
  const href = url ?? (typeof window === "undefined" ? "" : window.location.href);

  // 服务端先按「不支持」渲染，水合后再修正，避免 hydration 不一致
  const supported = useSyncExternalStore(
    subscribe,
    () => canNativeShare({ files, text, title, url: href }),
    () => false,
  );

  const isDisabled = Boolean(disabled) || !supported;

  async function handleClick() {
    if (isDisabled) return;
    onClick?.();

    // 这里不能有 await：必须在用户手势的同步调用栈里唤起分享面板
    const result = await shareNative({ files, text, title, url: href });
    onShare?.(result);
  }

  return (
    <button
      {...rest}
      ref={ref}
      type="button"
      className={className}
      disabled={isDisabled}
      onClick={handleClick}
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 6,
        cursor: isDisabled ? "not-allowed" : "pointer",
        ...style,
        ...(isDisabled ? { opacity: 0.6 } : {}),
      }}
    >
      {children}
    </button>
  );
});

NativeShareButton.displayName = "NativeShareButton";
