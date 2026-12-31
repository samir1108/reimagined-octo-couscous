import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { EmotionCheck } from "./EmotionCheck";

export function Emotion140Widget(props: WidgetProps) {
  return <EmotionCheck {...props} title="Mood 3" detail="Nothing to fix." low="closed" high="open" />;
}