import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { EmotionCheck } from "./EmotionCheck";

export function Emotion139Widget(props: WidgetProps) {
  return <EmotionCheck {...props} title="Cool 2" detail="Name it gently." low="soft" high="intense" />;
}