import type { Metadata } from "next";
import { NativeShareButton, NativeShareIcon } from "./native_share_button";
import {
  buildShareDescription,
  buildShareTitle,
  raceResult,
} from "./race-result";

export const metadata: Metadata = {
  title: buildShareTitle(raceResult),
  description: buildShareDescription(raceResult),
};

export default function Home() {
  const title = buildShareTitle(raceResult);
  const text = `模拟前四名：${raceResult.top4
    .map((horseNo) => `#${horseNo}`)
    .join(" → ")}`;

  return (
    <main className="mx-auto flex max-w-2xl flex-col gap-4 p-6">
      <h1 className="text-2xl font-bold">{title}</h1>
      <p className="text-sm text-neutral-500">
        {raceResult.raceName} · {raceResult.distance} · {raceResult.going}
      </p>
      <p className="text-lg font-semibold">{text}</p>

      <NativeShareButton
        title={title}
        text={text}
        htmlTitle="系统分享"
        style={{
          width: "fit-content",
          padding: "10px 18px",
          borderRadius: 999,
          background: "#111",
          color: "#fff",
          fontSize: 14,
          fontWeight: 500,
        }}
      >
        <NativeShareIcon size={18} />
        分享
      </NativeShareButton>
    </main>
  );
}
