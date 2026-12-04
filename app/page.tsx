import type { Metadata } from "next";
import ShareButtons from "./share-buttons";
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
  return (
    <main className="mx-auto flex max-w-2xl flex-col gap-4 p-6">
      <h1 className="text-2xl font-bold">{buildShareTitle(raceResult)}</h1>
      <p className="text-sm text-neutral-500">
        {raceResult.raceName} · {raceResult.distance} · {raceResult.going}
      </p>
      <p className="text-lg font-semibold">
        模拟前四名：{raceResult.top4.map((horseNo) => `#${horseNo}`).join(" → ")}
      </p>
      <ShareButtons />
    </main>
  );
}
