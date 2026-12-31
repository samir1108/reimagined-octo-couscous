import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { EmotionCheck } from "./EmotionCheck";

export function Emotion192Widget(props: WidgetProps) {
  return <EmotionCheck {...props} title="Gratitude 5" detail="Let it be here." low="quiet" high="loud" />;
}