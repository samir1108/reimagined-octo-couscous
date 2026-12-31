import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { EmotionCheck } from "./EmotionCheck";

export function Emotion158Widget(props: WidgetProps) {
  return <EmotionCheck {...props} title="Warmth 3" detail="Nothing to fix." low="closed" high="open" />;
}