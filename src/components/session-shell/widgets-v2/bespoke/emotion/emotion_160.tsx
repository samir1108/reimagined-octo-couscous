import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { EmotionCheck } from "./EmotionCheck";

export function Emotion160Widget(props: WidgetProps) {
  return <EmotionCheck {...props} title="Mood 4" detail="Let it move through." low="calm" high="charged" />;
}