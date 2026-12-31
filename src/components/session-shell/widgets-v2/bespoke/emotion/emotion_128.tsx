import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { EmotionCheck } from "./EmotionCheck";

export function Emotion128Widget(props: WidgetProps) {
  return <EmotionCheck {...props} title="Love 2" detail="Nothing to fix." low="closed" high="open" />;
}