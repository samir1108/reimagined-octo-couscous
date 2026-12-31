import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { EmotionCheck } from "./EmotionCheck";

export function Emotion152Widget(props: WidgetProps) {
  return <EmotionCheck {...props} title="Gratitude 3" detail="Nothing to fix." low="closed" high="open" />;
}