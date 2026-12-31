import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { EmotionCheck } from "./EmotionCheck";

export function Emotion186Widget(props: WidgetProps) {
  return <EmotionCheck {...props} title="Anger 5" detail="Let it be here." low="quiet" high="loud" />;
}