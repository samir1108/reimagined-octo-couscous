import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { EmotionCheck } from "./EmotionCheck";

export function Emotion111Widget(props: WidgetProps) {
  return <EmotionCheck {...props} title="Awe" detail="Stay curious." low="mild" high="strong" />;
}