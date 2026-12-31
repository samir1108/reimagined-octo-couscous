import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { EmotionCheck } from "./EmotionCheck";

export function Emotion153Widget(props: WidgetProps) {
  return <EmotionCheck {...props} title="Worry 3" detail="Stay curious." low="mild" high="strong" />;
}