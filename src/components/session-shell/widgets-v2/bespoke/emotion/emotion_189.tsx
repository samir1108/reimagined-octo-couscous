import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { EmotionCheck } from "./EmotionCheck";

export function Emotion189Widget(props: WidgetProps) {
  return <EmotionCheck {...props} title="Compassion 5" detail="Stay curious." low="mild" high="strong" />;
}