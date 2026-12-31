import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { EmotionCheck } from "./EmotionCheck";

export function Emotion200Widget(props: WidgetProps) {
  return <EmotionCheck {...props} title="Mood 6" detail="Nothing to fix." low="closed" high="open" />;
}