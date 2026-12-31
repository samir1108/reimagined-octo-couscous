import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { EmotionCheck } from "./EmotionCheck";

export function Emotion117Widget(props: WidgetProps) {
  return <EmotionCheck {...props} title="Softness" detail="Stay curious." low="mild" high="strong" />;
}