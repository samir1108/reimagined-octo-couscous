import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { EmotionCheck } from "./EmotionCheck";

export function Emotion168Widget(props: WidgetProps) {
  return <EmotionCheck {...props} title="Love 4" detail="Let it be here." low="quiet" high="loud" />;
}