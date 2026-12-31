import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { EmotionCheck } from "./EmotionCheck";

export function EmotionFearWidget(props: WidgetProps) {
  return <EmotionCheck {...props} title="Fear" detail="The body is preparing, not predicting." low="calm" high="gripped" />;
}
