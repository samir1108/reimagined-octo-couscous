import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { EmotionCheck } from "./EmotionCheck";

export function Emotion130Widget(props: WidgetProps) {
  return <EmotionCheck {...props} title="Sadness 2" detail="Let it move through." low="calm" high="charged" />;
}