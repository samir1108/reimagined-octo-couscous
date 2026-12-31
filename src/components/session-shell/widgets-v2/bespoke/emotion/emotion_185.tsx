import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { EmotionCheck } from "./EmotionCheck";

export function Emotion185Widget(props: WidgetProps) {
  return <EmotionCheck {...props} title="Joy 5" detail="You are allowed to feel this." low="distant" high="close" />;
}