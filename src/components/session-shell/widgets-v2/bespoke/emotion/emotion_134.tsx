import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { EmotionCheck } from "./EmotionCheck";

export function Emotion134Widget(props: WidgetProps) {
  return <EmotionCheck {...props} title="Calm 2" detail="Nothing to fix." low="closed" high="open" />;
}