import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { EmotionCheck } from "./EmotionCheck";

export function Emotion181Widget(props: WidgetProps) {
  return <EmotionCheck {...props} title="Feeling 5" detail="Name it gently." low="soft" high="intense" />;
}