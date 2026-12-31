import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { EmotionCheck } from "./EmotionCheck";

export function Emotion177Widget(props: WidgetProps) {
  return <EmotionCheck {...props} title="Softness 4" detail="Stay curious." low="mild" high="strong" />;
}