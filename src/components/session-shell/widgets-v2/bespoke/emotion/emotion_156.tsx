import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { EmotionCheck } from "./EmotionCheck";

export function Emotion156Widget(props: WidgetProps) {
  return <EmotionCheck {...props} title="Tension 3" detail="Let it be here." low="quiet" high="loud" />;
}