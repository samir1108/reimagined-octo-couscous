import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { EmotionCheck } from "./EmotionCheck";

export function Emotion146Widget(props: WidgetProps) {
  return <EmotionCheck {...props} title="Anger 3" detail="Nothing to fix." low="closed" high="open" />;
}