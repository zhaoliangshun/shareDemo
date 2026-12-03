import ShareButton, { type ShareResultData } from "./share-button";

const result: ShareResultData = {
  meeting: "沙田馬場 Sha Tin",
  raceNumber: 5,
  raceName: "Class 3 Handicap",
  distance: "1200m",
  going: "Good",
  top4: [3, 7, 1, 9],
};

export default function Home() {
  return (
    <main>
      <ShareButton result={result} />
    </main>
  );
}
