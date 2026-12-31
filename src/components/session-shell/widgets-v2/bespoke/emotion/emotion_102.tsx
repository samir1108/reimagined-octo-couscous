import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { EmotionWheelWidget } from "./emotion_wheel";

export function EmotionWheelTwoWidget(props: WidgetProps) {
  return <EmotionWheelWidget {...props} />;
}
