import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { EmotionCheck } from "./EmotionCheck";

export function Emotion144Widget(props: WidgetProps) {
  return <EmotionCheck {...props} title="Grief 3" detail="Let it be here." low="quiet" high="loud" />;
}