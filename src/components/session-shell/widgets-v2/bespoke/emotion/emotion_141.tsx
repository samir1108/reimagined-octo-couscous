import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { EmotionCheck } from "./EmotionCheck";

export function Emotion141Widget(props: WidgetProps) {
  return <EmotionCheck {...props} title="Feeling 3" detail="Stay curious." low="mild" high="strong" />;
}