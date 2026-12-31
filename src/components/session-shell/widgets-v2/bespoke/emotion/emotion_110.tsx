import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { EmotionCheck } from "./EmotionCheck";

export function Emotion110Widget(props: WidgetProps) {
  return <EmotionCheck {...props} title="Sadness" detail="Nothing to fix." low="closed" high="open" />;
}