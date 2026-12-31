import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { EmotionCheck } from "./EmotionCheck";

export function Emotion162Widget(props: WidgetProps) {
  return <EmotionCheck {...props} title="Emotion Wheel 4" detail="Let it be here." low="quiet" high="loud" />;
}