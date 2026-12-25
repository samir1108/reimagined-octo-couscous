// Landing/auth background film playlist. One film plays, then the next, then repeats.
import f01 from "@/components/ambient/F01.mp4";
import la03 from "@/components/ambient/LA03.mp4";
import la04 from "@/components/ambient/LA04.mp4";
import la05 from "@/components/ambient/LA05.mp4";
import la06 from "@/components/ambient/LA06.mp4";
import la07 from "@/components/ambient/LA07.mp4";

export const LANDING_VIDEOS = [
  f01,
  la03,
  la04,
  la05,
  la06,
  la07,
] as const;

let cursor = 0;

export function getLandingVideo(): string {
  return LANDING_VIDEOS[cursor % LANDING_VIDEOS.length];
}

export function advanceLandingVideo(): string {
  cursor = (cursor + 1) % LANDING_VIDEOS.length;
  return LANDING_VIDEOS[cursor];
}
