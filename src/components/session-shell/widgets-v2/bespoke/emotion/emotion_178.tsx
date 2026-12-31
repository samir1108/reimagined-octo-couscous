import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { EmotionCheck } from "./EmotionCheck";

export function Emotion178Widget(props: WidgetProps) {
  return <EmotionCheck {...props} title="Warmth 4" detail="Let it move through." low="calm" high="charged" />;
}