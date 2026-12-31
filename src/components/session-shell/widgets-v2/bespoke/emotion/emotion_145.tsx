import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { EmotionCheck } from "./EmotionCheck";

export function Emotion145Widget(props: WidgetProps) {
  return <EmotionCheck {...props} title="Joy 3" detail="Name it gently." low="soft" high="intense" />;
}