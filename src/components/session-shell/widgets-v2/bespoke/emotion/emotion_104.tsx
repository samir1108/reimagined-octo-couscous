import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { EmotionCheck } from "./EmotionCheck";

export function EmotionGriefWidget(props: WidgetProps) {
  return <EmotionCheck {...props} title="Grief" detail="Love with nowhere to go." low="numb" high="raw" />;
}
