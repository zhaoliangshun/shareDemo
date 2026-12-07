import type { Metadata } from "next";
import ShareResult from "./share_result";
import { buildShareDescription, buildShareTitle, raceResult } from "./race-result";

/**
 * 站点地址：og:url / og:image 必须是带协议的完整 URL，微信 / WhatsApp /
 * Facebook 等平台抓取时才能解析。生产环境通过 SITE_URL 环境变量配置
 * （.env.local 里加 SITE_URL=https://your-domain.com 即可）。
 * 不用请求头推导：这个 Next 版本中 generateMetadata 里读 headers() 会
 * 阻塞预渲染并报错，且 OG 域名本来就应该固定为站点规范域名。
 */
const baseUrl = process.env.SITE_URL ?? "https://localhost:3001";

// 卡片四要素：标题（赛事+场次）、描述（前四名+责任博彩）、
// 缩略图（opengraph-image.tsx 文件约定自动注入 og:image）、链接（og:url）
export const metadata: Metadata = {
  metadataBase: new URL(baseUrl),
  title: buildShareTitle(raceResult),
  description: buildShareDescription(raceResult),
  openGraph: {
    type: "website",
    url: baseUrl,
    siteName: "Racing Sim",
    title: buildShareTitle(raceResult),
    description: buildShareDescription(raceResult),
  },
  twitter: {
    card: "summary_large_image",
    title: buildShareTitle(raceResult),
    description: buildShareDescription(raceResult),
  },
};

export default function Home() {
  return (
    <main className="mx-auto flex max-w-2xl flex-col gap-4 p-6">
      <h1 className="text-2xl font-bold">{buildShareTitle(raceResult)}</h1>
      <p className="text-sm text-neutral-500">
        {raceResult.raceName} · {raceResult.distance} · {raceResult.going}
      </p>
      <p className="text-lg font-semibold">
        模拟前四名：{raceResult.top4.map((horseNo) => `#${horseNo}`).join(" → ")}
      </p>

      <ShareResult />
    </main>
  );
}
