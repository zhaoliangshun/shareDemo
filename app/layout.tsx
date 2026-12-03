import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "系统原生分享示例",
  description: "系统原生分享示例。",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="zh-Hans">
      <body>{children}</body>
    </html>
  );
}
