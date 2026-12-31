import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Devotion159Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Ceremony 3" detail="Remember what matters." />;
}