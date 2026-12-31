import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { EmotionCheck } from "./EmotionCheck";

export function Emotion165Widget(props: WidgetProps) {
  return <EmotionCheck {...props} title="Joy 4" detail="Stay curious." low="mild" high="strong" />;
}