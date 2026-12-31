import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { EmotionCheck } from "./EmotionCheck";

export function Emotion124Widget(props: WidgetProps) {
  return <EmotionCheck {...props} title="Grief 2" detail="Let it move through." low="calm" high="charged" />;
}