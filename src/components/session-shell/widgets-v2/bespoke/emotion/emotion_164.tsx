import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { EmotionCheck } from "./EmotionCheck";

export function Emotion164Widget(props: WidgetProps) {
  return <EmotionCheck {...props} title="Grief 4" detail="Nothing to fix." low="closed" high="open" />;
}