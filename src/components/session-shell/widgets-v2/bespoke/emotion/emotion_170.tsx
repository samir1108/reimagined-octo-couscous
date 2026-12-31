import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { EmotionCheck } from "./EmotionCheck";

export function Emotion170Widget(props: WidgetProps) {
  return <EmotionCheck {...props} title="Sadness 4" detail="Nothing to fix." low="closed" high="open" />;
}