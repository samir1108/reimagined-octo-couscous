import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { EmotionCheck } from "./EmotionCheck";

export function Emotion195Widget(props: WidgetProps) {
  return <EmotionCheck {...props} title="Peace 5" detail="Stay curious." low="mild" high="strong" />;
}