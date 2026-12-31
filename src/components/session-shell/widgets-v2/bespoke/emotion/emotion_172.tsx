import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { EmotionCheck } from "./EmotionCheck";

export function Emotion172Widget(props: WidgetProps) {
  return <EmotionCheck {...props} title="Gratitude 4" detail="Let it move through." low="calm" high="charged" />;
}