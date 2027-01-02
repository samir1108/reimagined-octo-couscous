import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Arrival129Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Opening 2" detail="One breath to arrive." />;
}