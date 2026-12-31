import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { EmotionCheck } from "./EmotionCheck";

export function Emotion135Widget(props: WidgetProps) {
  return <EmotionCheck {...props} title="Peace 2" detail="Stay curious." low="mild" high="strong" />;
}