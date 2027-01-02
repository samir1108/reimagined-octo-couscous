import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Arrival159Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Start Line 3" detail="One breath to arrive." />;
}