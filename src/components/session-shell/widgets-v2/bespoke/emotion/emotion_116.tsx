import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { EmotionCheck } from "./EmotionCheck";

export function Emotion116Widget(props: WidgetProps) {
  return <EmotionCheck {...props} title="Tension" detail="Nothing to fix." low="closed" high="open" />;
}