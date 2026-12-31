import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { EmotionCheck } from "./EmotionCheck";

export function Emotion126Widget(props: WidgetProps) {
  return <EmotionCheck {...props} title="Anger 2" detail="Let it be here." low="quiet" high="loud" />;
}