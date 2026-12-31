import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { EmotionCheck } from "./EmotionCheck";

export function Emotion182Widget(props: WidgetProps) {
  return <EmotionCheck {...props} title="Emotion Wheel 5" detail="Nothing to fix." low="closed" high="open" />;
}