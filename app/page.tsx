import type { Metadata } from "next";
import { headers } from "next/headers";
import ShareButton from "./share-button";
import {
  buildShareDescription,
  buildShareTitle,
  raceResult,
} from "./race-result";

/** 取当前请求的站点地址，保证卡片里的链接与图片都是绝对地址 */
async function getBaseUrl() {
  const headerList = await headers();
  const host =
    headerList.get("x-forwarded-host") ??
    headerList.get("host") ??
    "localhost:3001";
  const protocol = headerList.get("x-forwarded-proto") ?? "https";
  return `${protocol}://${host}`;
}

export async function generateMetadata(): Promise<Metadata> {
  const baseUrl = await getBaseUrl();
  const title = buildShareTitle(raceResult);
  const description = buildShareDescription(raceResult);
  const image = `${baseUrl}/api/og`;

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

export default function Home() {
  return (
    <main>
      <ShareButton />
    </main>
  );
}
