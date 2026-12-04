"use client";

import {
  forwardRef,
  useSyncExternalStore,
  type ButtonHTMLAttributes,
  type CSSProperties,
  type MouseEvent,
  type ReactNode,
  type SVGProps,
} from "react";

/**
 * 从 react-share 中抽出来的 NativeShareButton：
 * 只依赖浏览器原生的 navigator.share，不需要任何第三方包。
 */

/** 传给 navigator.share 的数据，字段都是可选的 */
export type NativeShareData = Pick<ShareData, "files" | "text" | "title" | "url">;

/** 去掉空字段，避免部分浏览器（iOS Safari）因为空值拒绝分享 */
function normalizeShareData(data: NativeShareData): ShareData {
  return {
    ...(data.title ? { title: data.title } : {}),
    ...(data.text ? { text: data.text } : {}),
    ...(data.url ? { url: data.url } : {}),
    ...(data.files?.length ? { files: data.files } : {}),
  };
}

/** 当前环境是否支持原生分享；带 files 时还要检查是否支持分享文件 */
export function canNativeShare(data: NativeShareData = {}) {
  if (typeof navigator === "undefined" || typeof navigator.share !== "function") {
    return false;
  }
  if (!data.title && !data.text && !data.url && !data.files?.length) {
    return false;
  }

  const shareData = normalizeShareData(data);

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

/** 调用系统分享面板；用户点「取消」不当作错误 */
export async function shareNative(data: NativeShareData) {
  if (!canNativeShare(data)) {
    throw new Error(
      data.files?.length ? "当前环境不支持分享文件" : "当前环境不支持原生分享",
    );
  }

  await navigator.share(normalizeShareData(data));
}

/** 默认图标：方框 + 向上箭头（iOS 风格分享图标） */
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
> & {
  children?: ReactNode;
  files?: File[];
  text?: string;
  title?: string;
  /** 不传时默认分享当前页面地址 */
  url?: string;
  /** 原生 title 提示（避免与分享标题的 title 冲突） */
  htmlTitle?: string;
  onClick?: (event: MouseEvent<HTMLButtonElement>) => void;
};

/** 空订阅：用于「只在客户端取值」的场景 */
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
    htmlTitle,
    onClick,
    style,
    text,
    title,
    url,
    ...rest
  },
  ref,
) {
  const href = url ?? (typeof window === "undefined" ? "" : window.location.href);

  // 环境不支持时自动禁用；服务端先按不支持渲染，水合后再修正，避免不一致
  const isSupported = useSyncExternalStore(
    subscribe,
    () => canNativeShare({ files, text, title, url: href }),
    () => false,
  );

  const isDisabled = Boolean(disabled) || !isSupported;

  const resetStyle: CSSProperties = {
    display: "inline-flex",
    alignItems: "center",
    gap: 6,
    padding: 0,
    border: "none",
    background: "transparent",
    font: "inherit",
    color: "inherit",
    cursor: isDisabled ? "not-allowed" : "pointer",
  };

  async function handleClick(event: MouseEvent<HTMLButtonElement>) {
    if (isDisabled) return;

    onClick?.(event);
    if (event.defaultPrevented) return;

    try {
      // 这里不要有 await，必须在用户手势的同步调用栈里唤起分享面板
      await shareNative({ files, text, title, url: href });
    } catch (error) {
      // 用户取消不提示，其他错误交给上层处理
      if (!(error instanceof DOMException && error.name === "AbortError")) {
        throw error;
      }
    }
  }

  return (
    <button
      {...rest}
      ref={ref}
      type="button"
      className={className}
      disabled={isDisabled}
      title={htmlTitle}
      onClick={handleClick}
      style={{
        ...resetStyle,
        ...style,
        ...(isDisabled ? { opacity: 0.6 } : {}),
      }}
    >
      {children ?? <NativeShareIcon />}
    </button>
  );
});

NativeShareButton.displayName = "NativeShareButton";
