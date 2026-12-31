import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Wisdom152Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Truth 3" detail="Keep one phrase." />;
}