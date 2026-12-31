import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { EmotionCheck } from "./EmotionCheck";

export function EmotionAngerWidget(props: WidgetProps) {
  return <EmotionCheck {...props} title="Anger" detail="A signal, not a verdict." low="cool" high="hot" />;
}
