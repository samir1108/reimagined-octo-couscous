import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { EmotionCheck } from "./EmotionCheck";

export function Emotion112Widget(props: WidgetProps) {
  return <EmotionCheck {...props} title="Gratitude" detail="Let it move through." low="calm" high="charged" />;
}