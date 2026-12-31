import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { EmotionCheck } from "./EmotionCheck";

export function Emotion122Widget(props: WidgetProps) {
  return <EmotionCheck {...props} title="Emotion Wheel 2" detail="Nothing to fix." low="closed" high="open" />;
}