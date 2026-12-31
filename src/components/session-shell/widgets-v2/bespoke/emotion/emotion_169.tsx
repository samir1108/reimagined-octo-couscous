import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { EmotionCheck } from "./EmotionCheck";

export function Emotion169Widget(props: WidgetProps) {
  return <EmotionCheck {...props} title="Compassion 4" detail="Name it gently." low="soft" high="intense" />;
}