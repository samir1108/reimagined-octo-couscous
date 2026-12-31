import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { EmotionCheck } from "./EmotionCheck";

export function Emotion138Widget(props: WidgetProps) {
  return <EmotionCheck {...props} title="Warmth 2" detail="Let it be here." low="quiet" high="loud" />;
}