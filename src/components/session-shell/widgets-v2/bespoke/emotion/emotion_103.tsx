import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { EmotionCheck } from "./EmotionCheck";

export function EmotionTendernessWidget(props: WidgetProps) {
  return <EmotionCheck {...props} title="Tenderness" detail="Something soft is here." low="closed" high="open" />;
}
