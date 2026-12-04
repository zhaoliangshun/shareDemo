"use client";

import { useSyncExternalStore } from "react";
import {
  EmailLegacyIcon,
  EmailShareButton,
  FacebookLegacyIcon,
  FacebookShareButton,
  LineLegacyIcon,
  LineShareButton,
  NativeShareButton,
  NativeShareLegacyIcon,
  TelegramLegacyIcon,
  TelegramShareButton,
  WeiboLegacyIcon,
  WeiboShareButton,
  WhatsappLegacyIcon,
  WhatsappShareButton,
  XLegacyIcon,
  XShareButton,
} from "react-share";
import { buildShareTitle, raceResult } from "./race-result";

const ICON_SIZE = 44;

// 页面地址只在浏览器端存在：服务端快照返回空串，水合后再取真实地址
const subscribe = () => () => {};
const getSnapshot = () => window.location.href;
const getServerSnapshot = () => "";

export default function ShareButtons() {
  const url = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  if (!url) return null;

  const title = buildShareTitle(raceResult);
  const message = `${title}｜模拟前四名：${raceResult.top4
    .map((horseNo) => `#${horseNo}`)
    .join(" → ")}`;

  return (
    <div className="flex flex-wrap items-center gap-3">
      {/* 原生分享：支持的设备上弹出系统分享面板 */}
      <NativeShareButton url={url} title={title} text={message} htmlTitle="系统分享">
        <NativeShareLegacyIcon size={ICON_SIZE} round />
      </NativeShareButton>

      <WhatsappShareButton url={url} message={message} htmlTitle="分享到 WhatsApp">
        <WhatsappLegacyIcon size={ICON_SIZE} round />
      </WhatsappShareButton>

      <TelegramShareButton url={url} text={message} htmlTitle="分享到 Telegram">
        <TelegramLegacyIcon size={ICON_SIZE} round />
      </TelegramShareButton>

      <LineShareButton url={url} text={message} htmlTitle="分享到 LINE">
        <LineLegacyIcon size={ICON_SIZE} round />
      </LineShareButton>

      <XShareButton
        url={url}
        text={message}
        hashtags={["racing", "simulation"]}
        htmlTitle="分享到 X"
      >
        <XLegacyIcon size={ICON_SIZE} round />
      </XShareButton>

      <FacebookShareButton url={url} hashtag="#racing" htmlTitle="分享到 Facebook">
        <FacebookLegacyIcon size={ICON_SIZE} round />
      </FacebookShareButton>

      <WeiboShareButton url={url} shareTitle={message} htmlTitle="分享到微博">
        <WeiboLegacyIcon size={ICON_SIZE} round />
      </WeiboShareButton>

      <EmailShareButton
        url={url}
        subject={title}
        body={message}
        htmlTitle="通过邮件分享"
      >
        <EmailLegacyIcon size={ICON_SIZE} round />
      </EmailShareButton>
    </div>
  );
}
