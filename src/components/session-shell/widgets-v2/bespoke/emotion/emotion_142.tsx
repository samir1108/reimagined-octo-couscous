import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { EmotionCheck } from "./EmotionCheck";

export function Emotion142Widget(props: WidgetProps) {
  return <EmotionCheck {...props} title="Emotion Wheel 3" detail="Let it move through." low="calm" high="charged" />;
}