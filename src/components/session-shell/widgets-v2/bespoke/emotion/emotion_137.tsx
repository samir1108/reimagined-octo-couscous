import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { EmotionCheck } from "./EmotionCheck";

export function Emotion137Widget(props: WidgetProps) {
  return <EmotionCheck {...props} title="Softness 2" detail="You are allowed to feel this." low="distant" high="close" />;
}