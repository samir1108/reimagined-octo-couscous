import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { EmotionCheck } from "./EmotionCheck";

export function EmotionFeelingWidget(props: WidgetProps) {
  return <EmotionCheck {...props} title="Feeling" detail="Let it be as big or small as it is." low="faint" high="all-encompassing" />;
}
