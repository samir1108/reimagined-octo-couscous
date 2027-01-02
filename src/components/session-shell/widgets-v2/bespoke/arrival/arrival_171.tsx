import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Arrival171Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Opening 4" detail="One breath to arrive." />;
}