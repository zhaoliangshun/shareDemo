/** 模拟结果数据（demo 用固定数据，接入真实接口时替换） */
export type RaceResult = {
  meeting: string;
  raceNumber: number;
  raceName: string;
  distance: string;
  going: string;
  /** 模拟结果前四名的马号，按名次排列 */
  top4: number[];
};

export const raceResult: RaceResult = {
  meeting: "沙田馬場 Sha Tin",
  raceNumber: 5,
  raceName: "Class 3 Handicap",
  distance: "1200m",
  going: "Good",
  top4: [3, 7, 1, 9],
};

/** 通用责任博彩提示（最终文案待 EA 确认） */
export const RESPONSIBLE_GAMBLING_MESSAGE =
  "博彩有风险，请理性参与；未满 18 岁人士不得参与。Gambling can be addictive. Play responsibly. 18+";

/** 分享标题：赛事 + 场次 */
export function buildShareTitle(result: RaceResult) {
  return `${result.meeting} · Race ${result.raceNumber}`;
}

/** 分享正文：赛事信息 + 前四名 + 结果链接 + 责任博彩提示 */
export function buildShareText(result: RaceResult, url: string) {
  const top4 = result.top4.map((horseNo) => `#${horseNo}`).join(" → ");

  return [
    `${result.meeting} · Race ${result.raceNumber}`,
    `${result.raceName} · ${result.distance} · ${result.going}`,
    `模拟前四名：${top4}`,
    `查看完整模拟结果：${url}`,
    RESPONSIBLE_GAMBLING_MESSAGE,
  ].join("\n");
}

/** 页面 description / 分享卡片描述 */
export function buildShareDescription(result: RaceResult) {
  const top4 = result.top4.map((horseNo) => `#${horseNo}`).join(" → ");
  return `模拟前四名：${top4}。${RESPONSIBLE_GAMBLING_MESSAGE}`;
}
