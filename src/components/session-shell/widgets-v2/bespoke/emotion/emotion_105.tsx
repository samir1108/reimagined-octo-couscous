import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { EmotionCheck } from "./EmotionCheck";

export function EmotionJoyWidget(props: WidgetProps) {
  return <EmotionCheck {...props} title="Joy" detail="Let it land without shrinking it." low="flat" high="bright" />;
}
