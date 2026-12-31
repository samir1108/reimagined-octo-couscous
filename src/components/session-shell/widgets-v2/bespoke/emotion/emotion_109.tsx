import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { EmotionCheck } from "./EmotionCheck";

export function Emotion109Widget(props: WidgetProps) {
  return <EmotionCheck {...props} title="Compassion" detail="Name it gently." low="soft" high="intense" />;
}