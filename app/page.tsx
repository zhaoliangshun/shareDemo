import { Suspense } from "react";
import type { Metadata } from "next";
import { headers } from "next/headers";
import { connection } from "next/server";
import ShareResult from "./share_result";
import { buildShareDescription, buildShareTitle, raceResult } from "./race-result";

/**
 * 从请求头推导站点绝对地址：og:url / og:image 必须是带协议的完整 URL，
 * 微信 / WhatsApp / Facebook 等平台抓取时才能解析。
 *
 * 优先级：
 * 1. SITE_URL 环境变量 —— 生产环境规范域名（.env 或部署平台配置）
 * 2. 请求头自动探测 —— 代理正确传递 x-forwarded-host / proto 即可命中
 * 3. 回退本地开发地址
 */
async function getBaseUrl() {
  const configured = process.env.SITE_URL;
  if (configured) return configured;

  const headerList = await headers();
  const forwardedHost = headerList
    .get("x-forwarded-host")
    ?.split(",")[0]
    ?.trim();
  const host = forwardedHost ?? headerList.get("host") ?? "localhost:3001";
  const forwardedProto = headerList
    .get("x-forwarded-proto")
    ?.split(",")[0]
    ?.trim();
  const protocol = forwardedProto ?? "https";

  return `${protocol}://${host}`;
}

// 卡片四要素：标题（赛事+场次）、描述（前四名+责任博彩）、
// 缩略图（显式拼接动态域名，图片由 opengraph-image.tsx 路由提供）、
// 链接（og:url）
// 注意：文件约定自动注入的 og:image 是静态解析的（不会跟随请求域名），
// 所以这里必须显式设置 images 才能在不同域名下都正确
export async function generateMetadata(): Promise<Metadata> {
  const baseUrl = await getBaseUrl();
  const title = buildShareTitle(raceResult);
  const description = buildShareDescription(raceResult);
  const image = `${baseUrl}/opengraph-image`;

  return {
    metadataBase: new URL(baseUrl),
    title,
    description,
    openGraph: {
      type: "website",
      url: baseUrl,
      siteName: "Racing Sim",
      title,
      description,
      images: [{ url: image, width: 1200, height: 630, alt: title }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image],
    },
  };
}

/**
 * cacheComponents 模式下，generateMetadata 读 headers() 属于运行时数据，
 * 必须在页面里放一个 connection() 动态标记（Next 官方推荐写法），
 * 包在 Suspense 里让静态外壳照常预渲染。
 */
const Connection = async () => {
  await connection();
  return null;
};

function DynamicMarker() {
  return (
    <Suspense>
      <Connection />
    </Suspense>
  );
}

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

      {/* 标记本页含运行时元数据（og:url / og:image 按请求域名生成） */}
      <DynamicMarker />
    </main>
  );
}
