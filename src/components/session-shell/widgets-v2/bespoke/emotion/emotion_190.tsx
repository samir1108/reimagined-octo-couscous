import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { EmotionCheck } from "./EmotionCheck";

export function Emotion190Widget(props: WidgetProps) {
  return <EmotionCheck {...props} title="Sadness 5" detail="Let it move through." low="calm" high="charged" />;
}