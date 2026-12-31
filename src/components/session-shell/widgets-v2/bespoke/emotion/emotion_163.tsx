import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { EmotionCheck } from "./EmotionCheck";

export function Emotion163Widget(props: WidgetProps) {
  return <EmotionCheck {...props} title="Tenderness 4" detail="Name it gently." low="soft" high="intense" />;
}