import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { EmotionCheck } from "./EmotionCheck";

export function Emotion198Widget(props: WidgetProps) {
  return <EmotionCheck {...props} title="Warmth 5" detail="Let it be here." low="quiet" high="loud" />;
}