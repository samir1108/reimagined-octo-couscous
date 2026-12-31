import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { EmotionCheck } from "./EmotionCheck";

export function Emotion129Widget(props: WidgetProps) {
  return <EmotionCheck {...props} title="Compassion 2" detail="Stay curious." low="mild" high="strong" />;
}