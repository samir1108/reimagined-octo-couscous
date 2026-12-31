import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { EmotionCheck } from "./EmotionCheck";

export function Emotion113Widget(props: WidgetProps) {
  return <EmotionCheck {...props} title="Worry" detail="You are allowed to feel this." low="distant" high="close" />;
}