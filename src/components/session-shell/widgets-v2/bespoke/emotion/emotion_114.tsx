import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { EmotionCheck } from "./EmotionCheck";

export function Emotion114Widget(props: WidgetProps) {
  return <EmotionCheck {...props} title="Calm" detail="Let it be here." low="quiet" high="loud" />;
}