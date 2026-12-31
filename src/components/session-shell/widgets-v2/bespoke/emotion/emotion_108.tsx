import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { EmotionCheck } from "./EmotionCheck";

export function Emotion108Widget(props: WidgetProps) {
  return <EmotionCheck {...props} title="Love" detail="Let it be here." low="quiet" high="loud" />;
}