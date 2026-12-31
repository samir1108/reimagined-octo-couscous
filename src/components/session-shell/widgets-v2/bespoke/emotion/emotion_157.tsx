import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { EmotionCheck } from "./EmotionCheck";

export function Emotion157Widget(props: WidgetProps) {
  return <EmotionCheck {...props} title="Softness 3" detail="Name it gently." low="soft" high="intense" />;
}