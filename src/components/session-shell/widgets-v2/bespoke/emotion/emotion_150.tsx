import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { EmotionCheck } from "./EmotionCheck";

export function Emotion150Widget(props: WidgetProps) {
  return <EmotionCheck {...props} title="Sadness 3" detail="Let it be here." low="quiet" high="loud" />;
}