import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Devotion189Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Surrender 5" detail="Remember what matters." />;
}