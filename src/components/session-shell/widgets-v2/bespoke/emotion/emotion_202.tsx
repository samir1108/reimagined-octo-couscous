import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { EmotionCheck } from "./EmotionCheck";

export function Emotion202Widget(props: WidgetProps) {
  return <EmotionCheck {...props} title="Emotion Wheel 6" detail="Let it move through." low="calm" high="charged" />;
}