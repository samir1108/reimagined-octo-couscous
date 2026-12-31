import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Devotion177Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Worship 4" detail="Remember what matters." />;
}