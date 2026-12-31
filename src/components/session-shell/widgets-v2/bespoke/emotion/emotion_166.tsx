import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { EmotionCheck } from "./EmotionCheck";

export function Emotion166Widget(props: WidgetProps) {
  return <EmotionCheck {...props} title="Anger 4" detail="Let it move through." low="calm" high="charged" />;
}