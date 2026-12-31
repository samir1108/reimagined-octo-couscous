import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { EmotionCheck } from "./EmotionCheck";

export function Emotion196Widget(props: WidgetProps) {
  return <EmotionCheck {...props} title="Tension 5" detail="Let it move through." low="calm" high="charged" />;
}