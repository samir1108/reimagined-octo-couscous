import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Devotion135Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Divine 2" detail="Remember what matters." />;
}